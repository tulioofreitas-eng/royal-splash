import { expect, test, type Page } from "@playwright/test";

// RS-02.12, parte 1 — nas quatro LPs RJ, o botão "WhatsApp" do topo abre conversa de verdade,
// pela mesma janela do flutuante: aceite, registro e atribuição iguais. Quem leva ao briefing pede solicitação.
const LPS = [
  { path: "/lp/vazamento-rj", intent: "POOL_LEAK_DETECTION", cta: "Solicitar diagnóstico" },
  { path: "/lp/piscinas-rj", intent: "POOL_CONSTRUCTION", cta: "Solicitar avaliação" },
  { path: "/lp/reforma-rj", intent: "MAJOR_RENOVATION", cta: "Solicitar avaliação" },
  { path: "/lp/fibra-rj", intent: "FIBERGLASS_POOL_RESTORATION", cta: "Solicitar avaliação" },
];
const PAID = "?utm_source=google&utm_medium=cpc&utm_campaign=Teste&gclid=RS0212-synthetic-gclid_000000";

async function open(page: Page, path: string, marketing?: boolean) {
  const leads: any[] = [];
  await page.addInitScript((m) => {
    (window as any).__abertas = [];
    window.open = ((url?: string | URL) => { (window as any).__abertas.push(String(url)); return null; }) as typeof window.open;
    if (m !== undefined) (window as any).__royalMeasurementConsent = { get: () => ({ analytics: false, marketing: m }) };
  }, marketing);
  await page.route("**/api/whatsapp-click", (route) => route.fulfill({ status: 204 }));
  await page.route("**/api/site-lead", (route) => { leads.push(route.request().postDataJSON()); return route.fulfill({ status: 201, json: { ok: true, replay: false, caseId: "c1", protocol: "P1" } }); });
  await page.goto(path + PAID);
  await expect(page.locator("[data-briefing]")).toHaveAttribute("data-form-ready", "");
  return leads;
}
const opened = (page: Page) => page.evaluate(() => (window as any).__abertas as string[]);
const events = (page: Page, name: string) => page.evaluate((n) => ((window as any).dataLayer || []).filter((e: any) => e.event === n), name);

for (const lp of LPS) {
  test.describe(lp.path, () => {
    test("o botão WhatsApp abre a janela; sem o aceite nada é aberto nem enviado; Esc devolve o foco", async ({ page }) => {
      const leads = await open(page, lp.path);
      const button = page.locator(".lpe-hero").getByRole("button", { name: "WhatsApp", exact: true });
      await expect(button).toHaveCount(1);
      await button.click();
      await expect(page.locator("#whatsapp-modal")).toBeVisible();
      await expect(page).not.toHaveURL(/#avaliacao/);
      await page.locator("#wa-nome").fill("Teste Local");
      await page.locator("#wa-telefone").fill("(21) 98765-4321");
      await page.locator("#wa-enviar").click();
      await expect(page.locator("#wa-erro")).toHaveText("Confirme que leu a Política de Privacidade.");
      expect(await opened(page)).toEqual([]);
      expect(leads).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(page.locator("#whatsapp-modal")).toBeHidden();
      await expect(button).toBeFocused();
    });

    for (const marketing of [true, false]) {
      test(`com o aceite abre uma conversa e um registro; Marketing ${marketing ? "aceito leva" : "recusado não leva"} atribuição nem evento a mais`, async ({ page }) => {
        const leads = await open(page, lp.path, marketing);
        await page.locator(".lpe-hero").getByRole("button", { name: "WhatsApp", exact: true }).click();
        await page.locator("#wa-nome").fill("Teste Local");
        await page.locator("#wa-telefone").fill("(21) 98765-4321");
        await page.locator("#wa-consentimento").check();
        await page.locator("#wa-enviar").click();
        await expect.poll(() => leads.length).toBe(1);
        const urls = await opened(page);
        expect(urls).toHaveLength(1);
        expect(urls[0]).toMatch(/^https:\/\/wa\.me\/5521982590643\?text=/);
        expect(leads[0]).toMatchObject({ pageRef: lp.path, name: "Teste Local", consent: true, source: "site" });
        expect(Boolean(leads[0].attribution)).toBe(marketing);
        await expect.poll(async () => (await events(page, "intake_created")).length).toBe(marketing ? 1 : 0);
        const clicks = await events(page, "whatsapp_click");
        expect(clicks).toHaveLength(marketing ? 1 : 0);
        if (marketing) expect(clicks[0]).toMatchObject({ service_intent: lp.intent, entry_surface: lp.path });
      });
    }

    test("todo botão chamado WhatsApp abre conversa; o que leva ao briefing pede solicitação", async ({ page }) => {
      await open(page, lp.path);
      const targets = await page.locator('main a[href="#avaliacao"]').allTextContents();
      expect(targets[0]).toBe(lp.cta);
      for (const text of targets) expect(text).not.toMatch(/whatsapp/i);
      for (const link of await page.getByRole("link", { name: /whatsapp/i }).all()) expect(await link.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/5521982590643/);
    });
  });
}
