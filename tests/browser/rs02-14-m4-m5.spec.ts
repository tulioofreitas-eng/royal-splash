import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// RS-02.14-M4/M5. Dados fictícios. No navegador, toda chamada a /api é respondida pelo próprio teste;
// os testes diretos no servidor só rodam fora de produção (recebimento simulado).
const REF = "royal-privacy-r2";
const CONSENT = "Li a Política de Privacidade e quero que a Royal Splash entre em contato sobre este pedido.";
const PHOTOS = "Envie só imagens do local. Evite fotos com pessoas, principalmente crianças.";
const LPS = ["corporativo", "fibra", "fibra-rj", "lazer", "piscinas", "piscinas-rj", "reforma", "reforma-rj", "reparo-subaquatico", "sauna", "vazamento", "vazamento-rj"];
const WITH_WINDOW = ["fibra-rj", "piscinas-rj", "reforma-rj", "vazamento-rj"];

const watch = async (page: Page, reply = { status: 201, json: { ok: true, caseId: "caso-ficticio", protocol: "T-1", replay: false } as Record<string, unknown> }) => {
  const leads: any[] = [];
  await page.addInitScript(() => { window.open = () => null; });
  await page.route("**/api/**", (route) => {
    if (new URL(route.request().url()).pathname === "/api/site-lead") leads.push(route.request().postDataJSON());
    return route.fulfill(reply);
  });
  return leads;
};
const text = async (page: Page, selector: string) => (await page.locator(selector).innerText()).replace(/\s+/g, " ").trim();

test("policy: one version and one date at the top and at the bottom, nothing pending", async ({ page }) => {
  await page.goto("/politica-de-privacidade");
  await expect(page.locator("[data-policy-ref]")).toHaveText([REF, REF]);
  const dates = await page.locator("main time").allInnerTexts();
  expect(dates).toHaveLength(2);
  expect(dates[0].toLowerCase()).toBe(dates[1].toLowerCase());
  await expect(page.locator("main h2")).toHaveCount(14);
  await expect(page.locator("main")).not.toContainText(/\[C\d|undefined|royal-privacy-r1/);
});

test("policy: accessible, tables readable and no sideways scroll at every width", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/politica-de-privacidade");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${width}px`).toBe(true);
    await expect(page.getByRole("table")).toHaveCount(2);
    await expect(page.getByRole("row")).toHaveCount(12);
    if (width === 390 || width === 1440) expect((await new AxeBuilder({ page }).include("main").analyze()).violations).toEqual([]);
  }
});

test("server: accepts r2 and a page opened before it; refuses an unknown version", async ({ request }) => {
  const send = (changes: Record<string, unknown>) => request.post("/api/site-lead", { data: {
    submissionRef: crypto.randomUUID(), consentCapturedAt: new Date().toISOString(), projectContext: "residencial", projectNeed: "Teste local",
    name: "Teste Local", phone: "(21) 98765-4321", consent: true, source: "site", pageRef: "/lp/reforma-rj", ...changes,
  } });
  expect((await send({ policyRef: REF })).status()).toBe(200);
  expect((await send({})).status()).toBe(200);
  const unknown = await send({ policyRef: "royal-privacy-r9" });
  expect(unknown.status()).toBe(400);
  expect(await unknown.json()).toEqual({ error: "invalid_policy" });
  expect((await send({ policyRef: REF, consent: false })).status()).toBe(400);
});

const fillBriefing = async (page: Page, slug: string) => {
  await page.goto(`/lp/${slug}`);
  await expect(page.locator("[data-briefing]")).toHaveAttribute("data-form-ready", "");
  for (const step of [1, 2]) {
    await page.locator(`[data-step="${step}"] .vz-choice`).first().click();
    await expect(page.locator(`[data-step="${step + 1}"]`)).toHaveClass(/is-current/);
    await page.waitForTimeout(450);
  }
  await page.fill("[name=nome]", "Teste Local");
  await page.fill("[name=telefone]", "(21) 98765-4321");
  await page.fill("[name=cidade]", "Petrópolis");
  if (slug === "reparo-subaquatico") await page.locator('.vz-choice:has(input[name="local"])').first().click();
};

for (const slug of LPS) {
  test(`/lp/${slug}: single consent text, photo notice, and r2 sent with the confirmation`, async ({ page }) => {
    const leads = await watch(page);
    await fillBriefing(page, slug);
    expect(await text(page, ".lpe-aceite label")).toBe(CONSENT);
    await expect(page.locator("[data-attachment-input]")).toHaveAccessibleDescription(new RegExp(PHOTOS.replace(/\./g, "\\.")));
    await expect(page.locator("[name=consentimento]")).not.toBeChecked();
    await page.click("[data-submit-btn]");
    await expect(page.locator('[data-error-for="consentimento"]')).not.toBeEmpty();
    expect(leads).toEqual([]);
    await page.check("[name=consentimento]");
    await page.click("[data-submit-btn]");
    await expect(page.locator("[data-success-state]")).toBeVisible();
    expect(leads).toHaveLength(1);
    expect(leads[0]).toMatchObject({ policyRef: REF, consent: true, name: "Teste Local", phone: "(21) 98765-4321", city: "Petrópolis", source: "site", pageRef: `/lp/${slug}` });
    expect(leads[0].attribution).toBeUndefined();
  });
}

for (const slug of WITH_WINDOW) {
  test(`/lp/${slug}: the WhatsApp window uses the same text and sends r2`, async ({ page }) => {
    const leads = await watch(page);
    await page.goto(`/lp/${slug}`);
    await page.locator("#btn-abrir-whatsapp").click();
    expect(await text(page, ".lp-whatsapp-modal__consent label")).toBe(CONSENT);
    await expect(page.locator("#wa-consentimento")).not.toBeChecked();
    expect((await new AxeBuilder({ page }).include("#whatsapp-modal").analyze()).violations).toEqual([]);
    await page.fill("#wa-nome", "Teste Local");
    await page.fill("#wa-telefone", "(21) 98765-4321");
    await page.check("#wa-consentimento");
    await page.click("#wa-enviar");
    await expect.poll(() => leads.length).toBe(1);
    expect(leads[0]).toMatchObject({ policyRef: REF, consent: true, pageRef: `/lp/${slug}` });
  });
}

const fillProject = async (page: Page) => {
  await page.goto("/inicie-seu-projeto?objetivo=reformar");
  await page.locator('[data-brief-step="2"] .pb-choice').first().click();
  await expect(page.locator('[data-brief-step="3"]')).toHaveClass(/is-current/);
  await page.fill("#project-name", "Teste Local");
  await page.fill("#project-city", "Petrópolis");
  await page.fill("#project-email", "teste@example.com");
};

test("Inicie seu Projeto: same consent text, no photo notice, and r2 sent", async ({ page }) => {
  const leads = await watch(page);
  await fillProject(page);
  expect(await text(page, ".project-start__consent label")).toBe(CONSENT);
  await expect(page.locator("main")).not.toContainText("Envie só imagens");
  await expect(page.locator("#project-consent")).not.toBeChecked();
  await page.check("#project-consent");
  expect((await new AxeBuilder({ page }).include("[data-project-start-form]").analyze()).violations).toEqual([]);
  await page.locator('[data-project-start-form] button[type="submit"]').click();
  await expect(page.locator("[data-whatsapp-fallback]")).toBeVisible();
  expect(leads).toHaveLength(1);
  expect(leads[0]).toMatchObject({ policyRef: REF, consent: true, email: "teste@example.com", pageRef: "/inicie-seu-projeto" });
});

test("a version the server no longer accepts is explained and keeps what was typed", async ({ page }) => {
  await watch(page, { status: 400, json: { error: "invalid_policy" } });
  await fillProject(page);
  await page.check("#project-consent");
  await page.locator('[data-project-start-form] button[type="submit"]').click();
  await expect(page.locator("[data-error-summary]")).toContainText("A Política de Privacidade foi atualizada");
  await expect(page.locator("#project-name")).toHaveValue("Teste Local");

  await fillBriefing(page, "reforma-rj");
  await page.check("[name=consentimento]");
  await page.click("[data-submit-btn]");
  await expect(page.locator("[data-error-message]")).toContainText("A Política de Privacidade foi atualizada");
  await page.click("[data-review-btn]");
  await expect(page.locator("[name=nome]")).toHaveValue("Teste Local");
});
