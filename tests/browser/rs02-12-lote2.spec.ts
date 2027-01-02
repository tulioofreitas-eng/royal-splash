import { expect, test, type Page } from "@playwright/test";
import { BRIEFINGS } from "../../src/components/lp/briefing-servicos";

// RS-02.12 — o que é próprio do lote 2: três topos do Muse, WhatsApp como canal alternativo e código do serviço.
// O briefing está em rs02-10r-briefing-rj, rs02-11-briefing-dinamica e rs02-11f-flutuante-briefing.
const LPS = [
  { slug: "piscinas", cta: "Solicitar orçamento exclusivo", topo: "lado" },
  { slug: "corporativo", cta: "Solicitar orçamento", topo: "faixa" },
  { slug: "lazer", cta: "Solicitar orçamento exclusivo", topo: "lado" },
  { slug: "sauna", cta: "Solicitar orçamento exclusivo", topo: "lado" },
  // RS-02.13 — lote 3. "cartao": foto atrás do texto, como nas LPs RJ correspondentes.
  { slug: "reforma", cta: "Solicitar avaliação", topo: "cartao" },
  { slug: "fibra", cta: "Solicitar avaliação", topo: "cartao" },
  { slug: "vazamento", cta: "Solicitar orçamento exclusivo", topo: "cartao" },
  { slug: "reparo-subaquatico", cta: "Solicitar avaliação técnica", topo: "faixa" },
].filter(({ slug }) => slug in BRIEFINGS);

async function open(page: Page, slug: string, marketing?: boolean) {
  const seen = { leads: [] as any[], clicks: 0 };
  await page.addInitScript((m) => {
    (window as any).__abertas = [];
    window.open = ((url?: string | URL) => { (window as any).__abertas.push(String(url)); return null; }) as typeof window.open;
    if (m !== undefined) (window as any).__royalMeasurementConsent = { get: () => ({ analytics: false, marketing: m }) };
  }, marketing);
  await page.route("**/api/whatsapp-click", (route) => { seen.clicks += 1; return route.fulfill({ status: 204 }); });
  await page.route("**/api/site-lead", (route) => { seen.leads.push(route.request().postDataJSON()); return route.fulfill({ status: 201, json: { ok: true, replay: false, caseId: "c1", protocol: "P1" } }); });
  await page.goto(`/lp/${slug}?utm_source=google&utm_medium=cpc&gclid=RS0212-synthetic-gclid_000000`);
  await expect(page.locator("[data-briefing]")).toHaveAttribute("data-form-ready", "");
  return seen;
}
const opened = (page: Page) => page.evaluate(() => (window as any).__abertas as string[]);
const count = (page: Page, name: string) => page.evaluate((n) => ((window as any).dataLayer || []).filter((e: any) => e.event === n).length, name);

for (const lp of LPS) {
  test.describe(`/lp/${lp.slug}`, () => {
    test("topo: a solicitação leva ao briefing; WhatsApp abre uma conversa, sem registro nem conversão de pedido", async ({ page }) => {
      const seen = await open(page, lp.slug);
      const hero = page.locator(".lpe-hero");
      await expect(hero.getByRole("link")).toHaveCount(1);
      await expect(hero.getByRole("link", { name: lp.cta, exact: true })).toHaveAttribute("href", "#orcamento");
      await hero.getByRole("button", { name: "WhatsApp", exact: true }).click();
      const urls = await opened(page);
      expect(urls).toHaveLength(1);
      expect(urls[0]).toMatch(/^https:\/\/wa\.me\/5521992322157\?text=/);
      await expect.poll(() => seen.clicks).toBe(1);
      expect(seen.leads).toEqual([]);
      expect(await count(page, "whatsapp_click")).toBe(1);
      expect(await count(page, "intake_created")).toBe(0);
    });

    for (const marketing of [true, false]) {
      test(`Marketing ${marketing ? "aceito" : "recusado"}: clique duplo no envio é um pedido; WhatsApp depois não cria outro`, async ({ page }) => {
        const seen = await open(page, lp.slug, marketing);
        await page.locator('[data-step="1"] .vz-choice').first().click();
        await page.locator('.vz-choice:has(input[value="aberto"])').click();
        await page.locator('[name="nome"]').fill("Teste Local");
        await page.locator('[name="telefone"]').fill("(21) 98765-4321");
        await page.locator('[name="cidade"]').fill("Petrópolis");
        if ("local" in BRIEFINGS[lp.slug as keyof typeof BRIEFINGS]) await page.locator('.vz-choice:has([name="local"])').first().click();
        await page.locator('[name="consentimento"]').check();
        await page.locator("[data-submit-btn]").evaluate((button: HTMLButtonElement) => { button.click(); button.click(); });
        await expect(page.locator("[data-success-state]")).toBeVisible();
        expect(seen.leads).toHaveLength(1);
        expect(Boolean(seen.leads[0].attribution)).toBe(marketing);
        await page.locator("[data-whatsapp-continue]").click();
        const urls = await opened(page);
        expect(urls).toHaveLength(1);
        // SITES-UNIFORMIZA-01: origem, código e o que a pessoa respondeu.
        const texto = decodeURIComponent(urls[0]);
        const servico = BRIEFINGS[lp.slug as keyof typeof BRIEFINGS];
        expect(texto).toContain(`Olá! Vim pela página de ${servico.pagina} da Royal Splash e acabei de registrar meu briefing.`);
        expect(texto).toContain("Código de atendimento: ");
        expect(texto).toContain(`${servico.pergunta} ${servico.opcoes[0].label}`);
        expect(texto).toContain("Para quando? Aberto");
        expect(texto).toContain("Cidade: Petrópolis");
        expect(texto).not.toMatch(/null|undefined/);
        expect(seen.leads).toHaveLength(1);
        expect(await count(page, "intake_created")).toBe(marketing ? 1 : 0);
      });
    }

    test("topo do Muse: foto ao lado ou em faixa no computador; em cima, inteira na tela, no celular", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      const boxes = async (width: number, height: number) => {
        await page.setViewportSize({ width, height });
        await page.goto(`/lp/${lp.slug}`);
        return [(await page.locator(".lpe-hero__foto").boundingBox())!, (await page.locator(".lpe-hero__texto").boundingBox())!];
      };
      const [photo, text] = await boxes(1440, 900);
      if (lp.topo === "cartao") {
        for (const [behind, front] of [[photo, text], await boxes(390, 844), await boxes(320, 568)]) {
          expect(behind.y).toBeLessThanOrEqual(front.y + 1);
          expect(behind.y + behind.height).toBeGreaterThanOrEqual(front.y + front.height - 1);
          const inner = await page.locator(".lpe-hero__botoes > *").evaluateAll((els) => Math.max(...els.map((el) => el.getBoundingClientRect().right)));
          expect(inner).toBeLessThanOrEqual((await page.locator(".lpe-hero").boundingBox())!.x + (await page.locator(".lpe-hero").boundingBox())!.width - 12);
        }
        return;
      }
      if (lp.topo === "lado") {
        expect(photo.x).toBeGreaterThanOrEqual(text.x + text.width - 1);
        expect(photo.height).toBeGreaterThanOrEqual(439);
      } else {
        expect(photo.y + photo.height).toBeLessThanOrEqual(text.y + 1);
        expect(photo.height).toBe(340);
      }
      const [above, below] = await boxes(390, 844);
      expect(above.height).toBe(230);
      expect(above.y + above.height).toBeLessThanOrEqual(below.y + 1);
    });
  });
}
