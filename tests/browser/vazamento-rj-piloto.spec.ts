import { expect, test, type Page } from "@playwright/test";

// RS-02.8 — piloto Vazamento RJ: proteção sem JavaScript, +55 e "Revisar dados".
const PATH = "/lp/vazamento-rj";
const FORM = "[data-vazamento-intake-form]";

const choice = (page: Page, value: string) => page.locator(`.vz-choice:has(input[value="${value}"])`);
const step = (page: Page, n: number) => page.locator(`[data-step="${n}"]`);

async function fillContact(page: Page, phone = "(21) 98765-4321") {
  const form = page.locator(FORM);
  await expect(form).toHaveAttribute("data-form-ready", "");
  await choice(page, "nivel_baixando").click();
  await expect(step(page, 2)).toBeVisible();
  await choice(page, "aberto").click();
  await expect(step(page, 3)).toBeVisible();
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

// --- Briefing por cliques -------------------------------------------------

const ok = { status: 201, json: { ok: true, replay: false, caseId: "c1" } };

test("três passos: uma pergunta por vez, opções aprovadas e aceite desmarcado", async ({ page }) => {
  await page.goto(PATH);
  await expect(page.locator(FORM)).toHaveAttribute("data-form-ready", "");
  await expect(step(page, 1)).toBeVisible();
  await expect(step(page, 2)).toBeHidden();
  await expect(step(page, 3)).toBeHidden();
  expect(await step(page, 1).locator(".vz-choice__label").allTextContents()).toEqual(
    ["Nível baixando", "Suspeita na tubulação", "Umidade no entorno", "Já reparei e voltou", "Não sei dizer"]);
  expect(await step(page, 2).locator("input").evaluateAll((els) => els.map((el) => (el as HTMLInputElement).value))).toEqual(
    ["urgente", "proximos_meses", "aberto"]);
  expect(await page.locator(`${FORM} input:is([type=radio],[type=checkbox]):checked`).count()).toBe(0);
});

test("clicar na escolha avança, anuncia e leva o foco ao título do passo", async ({ page }) => {
  await page.goto(PATH);
  await expect(page.locator(FORM)).toHaveAttribute("data-form-ready", "");
  await choice(page, "umidade_entorno").click();
  await expect(step(page, 2).locator("legend")).toBeFocused();
  await expect(page.locator("[data-step-status]")).toHaveText("Escolhido: Umidade no entorno. Passo 2 de 3.");
  await choice(page, "urgente").click();
  await expect(step(page, 3).locator("legend")).toBeFocused();
  await expect(page.locator("[data-step-status]")).toHaveText("Escolhido: Urgente. Passo 3 de 3.");
});

test("continuar sem escolher: erro ligado ao grupo e foco na primeira opção", async ({ page }) => {
  await page.goto(PATH);
  await expect(page.locator(FORM)).toHaveAttribute("data-form-ready", "");
  await step(page, 1).locator("[data-step-next]").click();
  await expect(page.locator('[data-error-for="sinal"]')).toHaveText("Escolha uma opção para continuar.");
  await expect(step(page, 1).locator("input").first()).toBeFocused();
  await expect(step(page, 2)).toBeHidden();
  await choice(page, "nao_sei").click();
  await expect(step(page, 2)).toBeVisible();
  await expect(page.locator('[data-error-for="sinal"]')).toHaveText("");
});

test("erro do campo some assim que a pessoa corrige", async ({ page }) => {
  await page.goto(PATH);
  await expect(page.locator(FORM)).toHaveAttribute("data-form-ready", "");
  await choice(page, "nao_sei").click();
  await choice(page, "aberto").click();
  await submit(page);
  const nome = page.locator(`${FORM} input[name="nome"]`);
  await expect(nome).toHaveAttribute("aria-invalid", "true");
  await nome.fill("Teste Local");
  await expect(nome).toHaveAttribute("aria-invalid", "false");
  await expect(page.locator('[data-error-for="nome"]')).toHaveText("");
  await expect(page.locator('[data-error-for="cidade"]')).toHaveText("Informe a cidade.");
});

test("Voltar conserva todas as respostas", async ({ page }) => {
  await page.goto(PATH);
  await fillContact(page);
  await page.locator(`${FORM} textarea`).fill("Baixa 2 cm por dia");
  await step(page, 3).locator("[data-step-back]").click();
  await expect(step(page, 2).locator('input[value="aberto"]')).toBeChecked();
  await step(page, 2).locator("[data-step-back]").click();
  await expect(step(page, 1).locator('input[value="nivel_baixando"]')).toBeChecked();
  await step(page, 1).locator("[data-step-next]").click();
  await step(page, 2).locator("[data-step-next]").click();
  await expect(page.locator(`${FORM} input[name="nome"]`)).toHaveValue("Teste Local");
  await expect(page.locator(`${FORM} textarea`)).toHaveValue("Baixa 2 cm por dia");
  await expect(page.locator(`${FORM} input[name="consentimento"]`)).toBeChecked();
});

test("só com o teclado: seta seleciona sem avançar, Enter avança, envio único", async ({ page }) => {
  const posts: any[] = [];
  await page.route("**/api/site-lead", (route) => { posts.push(route.request().postDataJSON()); return route.fulfill(ok); });
  await page.goto(PATH);
  await expect(page.locator(FORM)).toHaveAttribute("data-form-ready", "");
  await step(page, 1).locator("input").first().focus();
  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(350);
  await expect(step(page, 1)).toBeVisible();
  await expect(step(page, 1).locator('input[value="suspeita_tubulacao"]')).toBeChecked();
  await page.keyboard.press("Enter");
  await expect(step(page, 2).locator("legend")).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await page.keyboard.press("Enter");
  await expect(step(page, 3).locator("legend")).toBeFocused();
  await page.keyboard.press("Tab"); await page.keyboard.type("Teste Teclado");
  await page.keyboard.press("Tab"); await page.keyboard.type("+55 21 98765-4321");
  await page.keyboard.press("Tab"); await page.keyboard.type("Niterói");
  await page.locator(`${FORM} input[name="consentimento"]`).focus();
  await page.keyboard.press("Space");
  await page.locator(`${FORM} [data-submit-btn]`).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-success-state]")).toBeVisible();
  expect(posts).toHaveLength(1);
  expect(posts[0]).toMatchObject({
    projectNeed: "Sinal observado: Suspeita na tubulação",
    timeline: "urgente",
    message: "Prazo: Urgente (próximas semanas)",
    pageRef: "/lp/vazamento-rj",
    projectContext: "residencial",
    source: "site",
    city: "Niterói",
    phone: "(21) 98765-4321",
    consent: true,
  });
  expect(posts[0].submissionRef).toMatch(/^RS-vazamento-rj-/);
  expect(Number.isNaN(Date.parse(posts[0].consentCapturedAt))).toBe(false);
  expect(await conversions(page)).toBe(1);
});

test("os passos não criam evento de medição; o envio cria só intake_created", async ({ page }) => {
  await page.route("**/api/site-lead", (route) => route.fulfill(ok));
  await page.goto(PATH);
  const names = () => page.evaluate(() => ((window as any).dataLayer || []).map((e: any) => e.event).filter(Boolean));
  const before = await names();
  await fillContact(page);
  expect(await names()).toEqual(before);
  await submit(page);
  await expect(page.locator("[data-success-state]")).toBeVisible();
  expect((await names()).slice(before.length)).toEqual(["intake_created"]);
});

test("depois do sucesso, novo pedido recomeça limpo no passo 01 com outra referência", async ({ page }) => {
  const refs: string[] = [];
  await page.route("**/api/site-lead", (route) => { refs.push(route.request().postDataJSON().submissionRef); return route.fulfill(ok); });
  await page.goto(PATH);
  await fillContact(page);
  await submit(page);
  await page.locator("[data-close-success]").click();
  await expect(step(page, 1)).toBeVisible();
  expect(await page.locator(`${FORM} input:checked`).count()).toBe(0);
  await fillContact(page);
  await submit(page);
  await expect(page.locator("[data-success-state]")).toBeVisible();
  expect(refs).toHaveLength(2);
  expect(refs[1]).not.toBe(refs[0]);
});

for (const width of [320, 390]) {
  test(`${width} px: sem rolagem lateral e alvos de 44 px nos três passos`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(PATH);
    await expect(page.locator(FORM)).toHaveAttribute("data-form-ready", "");
    const check = async () => {
      const bad = await page.evaluate((selector) => [...document.querySelectorAll<HTMLElement>(`${selector} :is(.vz-choice, button, input:not([type=radio]), textarea)`)]
        .map((el) => ({ el: el.outerHTML.slice(0, 60), r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && (r.height < 44 || r.width < 44))
        .map(({ el, r }) => `${el} ${r.width}x${r.height}`), FORM);
      expect(bad).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    };
    await check();
    await choice(page, "nao_sei").click();
    await expect(step(page, 2)).toBeVisible();
    await check();
    await choice(page, "proximos_meses").click();
    await expect(step(page, 3)).toBeVisible();
    await check();
  });
}

// --- RS-02.8-C: visual do Muse ---------------------------------------------

test("galeria: legenda visível na página e na foto ampliada, com Fechar em texto", async ({ page }) => {
  await page.goto(PATH);
  const captions = ["Escuta acústica", "Teste de pressão", "Inspeção localizada", "Reparo localizado"];
  expect(await page.locator(".galeria-zoom-figura figcaption").allTextContents()).toEqual(captions);
  for (const [i, caption] of captions.entries()) {
    await page.locator(".galeria-zoom-item").nth(i).click();
    await expect(page.locator("#lightbox")).toBeVisible();
    await expect(page.locator("#lightbox-legenda")).toHaveText(caption);
    await expect(page.locator(".galeria-zoom-fechar")).toContainText("Fechar");
    await page.keyboard.press("Escape");
    await expect(page.locator("#lightbox")).toBeHidden();
  }
});

test("topo fixo não cobre o título das âncoras", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const id of ["diagnostico", "estrutura-tubulacao", "reparo", "pagamento", "avaliacao"]) {
    await page.goto(`${PATH}#${id}`);
    await expect.poll(() => page.evaluate((anchor) => {
      const header = document.querySelector("[data-lp-header-visual]")!.getBoundingClientRect();
      const title = document.querySelector(`#${anchor} h2`)!.getBoundingClientRect();
      return header.top === 0 && header.height === 61 && title.top >= header.bottom && title.top < innerHeight;
    }, id)).toBe(true);
  }
});

test.describe("seções sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("todo o conteúdo fica visível", async ({ page }) => {
    await page.goto(PATH);
    for (const item of await page.locator(".lpe-item").all()) await expect(item).toHaveCSS("opacity", "1");
    await expect(page.locator(".lpe-item")).toHaveCount(8);
  });
});

test("com movimento, os itens surgem ao rolar e terminam visíveis", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(PATH);
  const last = page.locator(".lpe-item").last();
  await expect(last).toHaveClass(/lpe-espera/);
  await last.scrollIntoViewIfNeeded();
  await expect(last).not.toHaveClass(/lpe-espera/);
  await expect(last).toHaveCSS("opacity", "1");
});

test("rolagem suave só nos links internos; o resultado do envio não se move embaixo do clique", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route("**/api/site-lead", (route) => route.fulfill(ok));
  await page.goto(PATH);
  const behavior = () => page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
  expect(await behavior()).toBe("auto");
  await page.locator(".lpe-hero .lpe-botao--ouro").click();
  expect(await behavior()).toBe("smooth");
  await expect(page.locator("#avaliacao h2")).toBeInViewport();
  await expect.poll(behavior).toBe("auto");
  await fillContact(page);
  await submit(page);
  await expect(page.locator("[data-success-state]")).toBeVisible();
  expect(await behavior()).toBe("auto");
  await page.locator("[data-close-success]").click();
  await expect(step(page, 1)).toBeVisible();
});

test("computador: o WhatsApp flutuante fica na margem, sem cobrir o conteúdo", async ({ page }) => {
  for (const [width, height, label] of [[1024, 768, false], [1280, 720, false], [1440, 900, false], [1536, 864, true]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto(PATH);
    const fab = page.getByRole("button", { name: "Falar no WhatsApp" });
    await expect(fab).toBeVisible();
    const box = (await fab.boundingBox())!;
    const edge = await page.locator(".lpe-area").evaluateAll((els) => Math.max(...els.map((el) => el.getBoundingClientRect().right)));
    expect(box.x).toBeGreaterThanOrEqual(edge);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    expect(box.width > 100).toBe(label);
  }
});
