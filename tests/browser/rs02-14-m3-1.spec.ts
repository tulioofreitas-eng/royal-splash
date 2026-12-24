import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// RS-02.14-M3.1. Dados fictícios. No navegador, toda chamada a /api é respondida pelo próprio teste;
// os testes diretos no servidor só rodam fora de produção (recebimento simulado).
const MOBILE = "(21) 98765-4321";
const PHONE_ERROR = "Confira o telefone com DDD. Exemplo: (21) 98765-4321. Se preferir, deixe em branco e informe o e-mail.";
const LPS = ["corporativo", "fibra", "fibra-rj", "lazer", "piscinas", "piscinas-rj", "reforma", "reforma-rj", "reparo-subaquatico", "sauna", "vazamento", "vazamento-rj"];

const lead = (changes: Record<string, unknown>) => ({
  submissionRef: crypto.randomUUID(),
  consentCapturedAt: new Date().toISOString(),
  projectContext: "residencial",
  projectNeed: "Teste local",
  name: "Teste Local",
  consent: true,
  source: "site",
  pageRef: "/inicie-seu-projeto",
  ...changes,
});

test("server: valid phones and e-mail alone are accepted", async ({ request }) => {
  for (const contact of [
    { phone: MOBILE }, { phone: "21987654321" }, { phone: "+55 21 98765-4321" }, { phone: "021 98765-4321" }, { phone: "(21) 3456-7890" },
    { email: "teste@example.com" }, { email: "teste@example.com", phone: "" }, { email: "teste@example.com", phone: MOBILE },
  ]) {
    const response = await request.post("/api/site-lead", { data: lead(contact) });
    expect(response.status(), JSON.stringify(contact)).toBe(200);
    expect(await response.json()).toMatchObject({ ok: true, mock: true, caseId: "preview-mock" });
  }
});

test("server: an invalid phone is refused, with or without e-mail", async ({ request }) => {
  for (const phone of ["abc", "1234567", "98765-4321", "(20) 98765-4321", "(00) 00000-0000", "(21) 88765-4321", "+1 212 555 0100", 21987654321]) {
    const response = await request.post("/api/site-lead", { data: lead({ phone, email: "teste@example.com" }) });
    expect(response.status(), String(phone)).toBe(400);
    expect(await response.json()).toEqual({ error: "invalid_phone" });
  }
  const alone = await request.post("/api/site-lead", { data: lead({ phone: "abc" }) });
  expect(alone.status()).toBe(400);
  expect(await alone.json()).toEqual({ error: "invalid_phone" });
});

test("server: every landing page origin accepts a valid phone and refuses an invalid one", async ({ request }) => {
  for (const slug of LPS) {
    const pageRef = `/lp/${slug}`;
    expect((await request.post("/api/site-lead", { data: lead({ pageRef, phone: MOBILE }) })).status(), slug).toBe(200);
    expect((await request.post("/api/site-lead", { data: lead({ pageRef, phone: "1234567" }) })).status(), slug).toBe(400);
  }
});

type Reply = { status: number; json: Record<string, unknown> };
const OK: Reply = { status: 201, json: { ok: true, caseId: "caso-ficticio", protocol: "T-1", replay: false } };
const watch = async (page: Page, replies: Reply[] = []) => {
  const leads: any[] = [];
  await page.addInitScript(() => {
    (window as any).__submitted = 0;
    window.addEventListener("site:lead-submitted", () => { (window as any).__submitted += 1; });
  });
  await page.route("**/api/**", (route) => {
    if (new URL(route.request().url()).pathname === "/api/site-lead") leads.push(route.request().postDataJSON());
    return route.fulfill(replies.shift() ?? OK);
  });
  return { leads, submitted: () => page.evaluate(() => (window as any).__submitted as number) };
};
const reachContact = async (page: Page) => {
  await page.goto("/inicie-seu-projeto?objetivo=reformar");
  await page.locator('[data-brief-step="2"] .pb-choice').first().click();
  await expect(page.locator('[data-brief-step="3"]')).toHaveClass(/is-current/);
  await page.fill("#project-name", "Teste Local");
  await page.fill("#project-city", "Petrópolis");
  await page.locator(".pb-more summary").click();
  await page.fill("#project-question", "Detalhe fictício");
  await page.check("#project-consent");
};
const send = (page: Page) => page.locator('[data-project-start-form] button[type="submit"]').click();

test("Inicie seu Projeto: an invalid phone sends nothing, keeps every field and can be corrected", async ({ page }) => {
  const seen = await watch(page);
  await reachContact(page);
  await page.fill("#project-email", "teste@example.com");
  const phone = page.locator("#project-phone");
  for (const invalid of ["abc", "1234567", "98765-4321", "(20) 98765-4321"]) {
    await phone.fill(invalid);
    await send(page);
    await expect(phone).toHaveAccessibleDescription(PHONE_ERROR);
    await expect(phone).toHaveAttribute("aria-invalid", "true");
    await expect(phone).toBeFocused();
    await expect(phone).toHaveValue(invalid);
  }
  expect((await new AxeBuilder({ page }).include("[data-project-start-form]").analyze()).violations).toEqual([]);
  await expect(page.locator("#project-name")).toHaveValue("Teste Local");
  await expect(page.locator("#project-city")).toHaveValue("Petrópolis");
  await expect(page.locator("#project-question")).toHaveValue("Detalhe fictício");
  await expect(page.locator("#project-email")).toHaveValue("teste@example.com");
  await expect(page.locator("#project-consent")).toBeChecked();
  expect(seen.leads).toEqual([]);
  expect(await seen.submitted()).toBe(0);

  await phone.fill("+55 21 98765-4321");
  await send(page);
  await expect(page.locator("[data-whatsapp-fallback]")).toBeVisible();
  expect(seen.leads).toHaveLength(1);
  expect(seen.leads[0]).toMatchObject({ phone: MOBILE, email: "teste@example.com", consent: true, pageRef: "/inicie-seu-projeto" });
  expect(seen.leads[0].attribution).toBeUndefined();
  expect(await seen.submitted()).toBe(1);
});

test("Inicie seu Projeto: e-mail alone still works, and consent stays mandatory", async ({ page }) => {
  const seen = await watch(page);
  await reachContact(page);
  await page.fill("#project-email", "teste@example.com");
  await page.uncheck("#project-consent");
  await send(page);
  await expect(page.locator("#project-consent-error")).not.toBeEmpty();
  expect(seen.leads).toEqual([]);
  await page.check("#project-consent");
  await send(page);
  await expect(page.locator("[data-whatsapp-fallback]")).toBeVisible();
  expect(seen.leads).toHaveLength(1);
  expect(seen.leads[0].phone).toBeUndefined();
});

test("Inicie seu Projeto: a retry with another way of typing the number keeps one submissionRef", async ({ page }) => {
  const seen = await watch(page, [{ status: 503, json: { error: "temporarily_unavailable" } }]);
  await reachContact(page);
  await page.fill("#project-phone", "21987654321");
  await send(page);
  await expect(page.locator("[data-error-summary]")).toContainText("Não foi possível enviar");
  await page.fill("#project-phone", "+55 21 98765-4321");
  await send(page);
  await expect(page.locator("[data-whatsapp-fallback]")).toBeVisible();
  expect(seen.leads).toHaveLength(2);
  expect(seen.leads[1].submissionRef).toBe(seen.leads[0].submissionRef);
  expect(await seen.submitted()).toBe(1);
});

test("Inicie seu Projeto: a phone refused by the server points at the field and records no conversion", async ({ page }) => {
  const seen = await watch(page, [{ status: 400, json: { error: "invalid_phone" } }]);
  await reachContact(page);
  await page.fill("#project-phone", MOBILE);
  await send(page);
  await expect(page.locator("#project-phone-error")).toHaveText(PHONE_ERROR);
  await expect(page.locator("#project-phone")).toBeFocused();
  await expect(page.locator("#project-phone")).toHaveValue(MOBILE);
  await expect(page.locator("#project-name")).toHaveValue("Teste Local");
  expect(await seen.submitted()).toBe(0);
});

for (const slug of LPS) {
  test(`/lp/${slug}: the guided form refuses an invalid phone and sends a valid one`, async ({ page }) => {
    const seen = await watch(page);
    await page.goto(`/lp/${slug}`);
    await expect(page.locator("[data-briefing]")).toHaveAttribute("data-form-ready", "");
    for (const step of [1, 2]) {
      await page.locator(`[data-step="${step}"] .vz-choice`).first().click();
      await expect(page.locator(`[data-step="${step + 1}"]`)).toHaveClass(/is-current/);
      await page.waitForTimeout(450);
    }
    await page.fill("[name=nome]", "Teste Local");
    await page.fill("[name=cidade]", "Petrópolis");
    // O reparo subaquático também pergunta onde fica a piscina.
    if (slug === "reparo-subaquatico") await page.locator('.vz-choice:has(input[name="local"])').first().click();
    await page.check("[name=consentimento]");
    await page.fill("[name=telefone]", "1234567");
    await page.click("[data-submit-btn]");
    await expect(page.locator('[data-error-for="telefone"]')).toHaveText("Formato de telefone inválido.");
    expect(seen.leads).toEqual([]);
    expect(await seen.submitted()).toBe(0);
    await page.fill("[name=telefone]", "21987654321");
    await page.click("[data-submit-btn]");
    await expect(page.locator("[data-success-state]")).toBeVisible();
    expect(seen.leads).toHaveLength(1);
    expect(seen.leads[0]).toMatchObject({ phone: MOBILE, consent: true, pageRef: `/lp/${slug}` });
  });
}
