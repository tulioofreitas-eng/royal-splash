import { expect, test, type Page } from "@playwright/test";

// RS-02.8 — piloto Vazamento RJ: proteção sem JavaScript, +55 e "Revisar dados".
const PATH = "/lp/vazamento-rj";
const FORM = "[data-vazamento-intake-form]";

async function fillContact(page: Page, phone = "(21) 98765-4321") {
  const form = page.locator(FORM);
  await form.locator('input[name="nome"]').fill("Teste Local");
  await form.locator('input[name="telefone"]').fill(phone);
  await form.locator('input[name="cidade"]').fill("Rio de Janeiro");
  await form.locator('input[name="consentimento"]').check();
}
const submit = (page: Page) => page.locator(`${FORM} button[type="submit"]`).click();
const conversions = (page: Page) => page.evaluate(() =>
  ((window as any).dataLayer || []).filter((e: any) => e.event === "intake_created").length);

async function expectUnavailable(page: Page) {
  const notice = page.locator("[data-form-unavailable]");
  await expect(notice).toBeVisible({ timeout: 12_000 });
  await expect(notice).toHaveText("O formulário precisa de JavaScript. Fale pelo telefone (21) 98259-0643, WhatsApp ou contato@royalsplash.com.br.");
  await expect(notice.locator('a[href="tel:+5521982590643"]')).toBeVisible();
  await expect(notice.locator('a[href="https://wa.me/5521982590643"]')).toBeVisible();
  await expect(notice.locator('a[href="mailto:contato@royalsplash.com.br"]')).toBeVisible();
  // Nenhum controle do formulário pode ser usado ou enviado.
  const enabled = await page.locator(`${FORM} :is(input, select, textarea, button):not(:disabled)`).count();
  expect(enabled).toBe(0);
}

test.describe("sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("aviso com canais diretos e nenhum controle ativo", async ({ page }) => {
    await page.goto(PATH);
    await expectUnavailable(page);
    await expect(page.locator(FORM)).toHaveAttribute("method", "post");
    await expect(page).toHaveURL(new RegExp(`${PATH}$`));
  });
});

test("script que não carrega: o mesmo aviso e nenhum controle ativo", async ({ page }) => {
  await page.route("**/*", (route) => route.request().resourceType() === "script" ? route.abort() : route.continue());
  await page.goto(PATH);
  await expectUnavailable(page);
});

test("mesmo forçado, o envio nativo não põe dado na URL", async ({ page }) => {
  await page.route("**/*", (route) => route.request().resourceType() === "script" ? route.abort() : route.continue());
  await page.goto(PATH);
  const requests: string[] = [];
  await page.route("**/api/site-lead", (route) => { requests.push(`${route.request().method()} ${route.request().url()}`); return route.abort(); });
  await page.evaluate((selector) => {
    const form = document.querySelector<HTMLFormElement>(selector)!;
    form.querySelector<HTMLFieldSetElement>("[data-form-gate]")!.disabled = false;
    (form.elements.namedItem("nome") as HTMLInputElement).value = "Teste Local";
    form.submit();
  }, FORM);
  await expect.poll(() => requests.length).toBe(1);
  expect(requests[0]).toMatch(/^POST .*\/api\/site-lead$/);
});

test("com JavaScript: aviso oculto e formulário ativo", async ({ page }) => {
  await page.goto(PATH);
  await expect(page.locator(FORM)).toHaveAttribute("data-form-ready", "");
  await expect(page.locator("[data-form-unavailable]")).toBeHidden();
  await page.waitForTimeout(1500);
  await expect(page.locator("[data-form-unavailable]")).toBeHidden();
});

for (const [typed, sent] of [
  ["+55 21 98765-4321", "(21) 98765-4321"],
  ["+5521987654321", "(21) 98765-4321"],
  ["0055 (21) 3222-1234", "(21) 3222-1234"],
  ["5521987654321", "(21) 98765-4321"],
  ["(55) 98765-4321", "(55) 98765-4321"],
] as const) {
  test(`telefone ${typed} é aceito como ${sent}`, async ({ page }) => {
    let phone = "";
    await page.route("**/api/site-lead", (route) => { phone = route.request().postDataJSON().phone; return route.fulfill({ status: 201, json: { ok: true, replay: false, caseId: "c1" } }); });
    await page.goto(PATH);
    await fillContact(page, typed);
    await submit(page);
    await expect(page.locator("[data-success-state]")).toBeVisible();
    expect(phone).toBe(sent);
  });
}

for (const invalid of ["+55 21 1234", "+1 212 555 0100", "abc"]) {
  test(`telefone ${invalid} continua recusado`, async ({ page }) => {
    let posts = 0;
    await page.route("**/api/site-lead", (route) => { posts += 1; return route.abort(); });
    await page.goto(PATH);
    await fillContact(page, invalid);
    await submit(page);
    await expect(page.locator('[data-error-for="telefone"]')).toContainText("Formato de telefone inválido");
    expect(posts).toBe(0);
  });
}

test("400: Revisar dados volta com as respostas e reenvia a mesma referência", async ({ page }) => {
  const refs: string[] = [];
  await page.route("**/api/site-lead", (route) => {
    refs.push(route.request().postDataJSON().submissionRef);
    return refs.length === 1
      ? route.fulfill({ status: 400, json: { error: "invalid_submission" } })
      : route.fulfill({ status: 201, json: { ok: true, replay: false, caseId: "c1" } });
  });
  await page.goto(PATH);
  await fillContact(page);
  await submit(page);
  const review = page.locator("[data-review-btn]");
  await expect(review).toBeVisible();
  expect(await conversions(page)).toBe(0);
  await review.click();
  await expect(page.locator("[data-error-summary]")).toBeFocused();
  await expect(page.locator(`${FORM} input[name="nome"]`)).toHaveValue("Teste Local");
  await page.locator(`${FORM} input[name="nome"]`).fill("Teste Local Dois");
  await submit(page);
  await expect(page.locator("[data-success-state]")).toBeVisible();
  expect(refs).toHaveLength(2);
  expect(refs[1]).toBe(refs[0]);
  expect(await conversions(page)).toBe(1);
});

for (const status of [500, 502, 503]) {
  test(`${status}: resultado incerto não oferece Revisar dados, nem num 400 seguinte`, async ({ page }) => {
    let calls = 0;
    await page.route("**/api/site-lead", (route) => { calls += 1; return route.fulfill({ status: calls === 1 ? status : 400, json: { error: "x" } }); });
    await page.goto(PATH);
    await fillContact(page);
    await submit(page);
    await expect(page.locator("[data-error-state]")).toBeVisible();
    await expect(page.locator("[data-review-btn]")).toBeHidden();
    await page.locator("[data-retry-btn]").click();
    await expect(page.locator("[data-error-message]")).toContainText("Dados inválidos");
    await expect(page.locator("[data-review-btn]")).toBeHidden();
  });
}

test("replay não conta conversão", async ({ page }) => {
  await page.route("**/api/site-lead", (route) => route.fulfill({ status: 200, json: { ok: true, replay: true, caseId: "c1", protocol: "P1" } }));
  await page.goto(PATH);
  await fillContact(page);
  await submit(page);
  await expect(page.locator("[data-success-state]")).toBeVisible();
  expect(await conversions(page)).toBe(0);
});
