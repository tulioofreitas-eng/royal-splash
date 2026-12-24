// RS-02.10 — lote 1 no navegador: hero, âncoras, galeria, teclado e flutuante. O briefing está em rs02-10r-briefing-rj.spec.ts.
import { expect, test } from "@playwright/test";
import { BRIEFINGS } from "../../src/components/lp/briefing-servicos";

const TODAS = [
  { path: "/lp/piscinas-rj", ids: ["projeto", "alto-padrao", "financiamento", "avaliacao"], photos: 4 },
  { path: "/lp/reforma-rj", ids: ["revestimentos", "iluminacao-aquecimento", "automacao", "financiamento", "avaliacao"], photos: 4 },
  { path: "/lp/fibra-rj", ids: ["restauracao", "trincas-acabamento", "pu-gelcoat", "pagamento", "avaliacao"], photos: 3 },
  // RS-02.12 — lote 2.
  ...["piscinas", "corporativo", "lazer", "sauna"].map((slug) => ({ path: `/lp/${slug}`, ids: ["orcamento"], photos: 4 })),
  // RS-02.13 — lote 3. O Reparo tem uma foto só, sem galeria.
  { path: "/lp/reforma", ids: ["orcamento", "revestimentos", "iluminacao-aquecimento", "automacao", "financiamento", "avaliacao"], photos: 4 },
  { path: "/lp/fibra", ids: ["orcamento", "restauracao", "trincas-acabamento", "pu-gelcoat", "pagamento", "avaliacao"], photos: 3 },
  { path: "/lp/vazamento", ids: ["orcamento", "diagnostico", "estrutura-tubulacao", "reparo", "pagamento", "avaliacao"], photos: 4 },
  { path: "/lp/reparo-subaquatico", ids: ["orcamento"], photos: 0 },
];
const LPS = TODAS.filter(({ path }) => path.slice(4) in BRIEFINGS);

for (const { path, ids, photos } of LPS) {
  test.describe(path, () => {
    test("CTA do hero cabe acima do aviso de medição, sem rolagem lateral", async ({ page }) => {
      for (const [width, height, limit] of [[320, 568, 293], [375, 667, 411], [390, 844, 588], [430, 932, 695]]) {
        await page.setViewportSize({ width, height });
        await page.goto(path);
        const box = (await page.locator(".lpe-hero .lpe-botao--ouro").boundingBox())!;
        expect(box.y + box.height).toBeLessThan(limit);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      }
    });

    test("cada âncora para abaixo do topo fixo", async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 720 });
      for (const id of ids) {
        await page.goto("about:blank");
        await page.goto(`${path}#${id}`);
        await expect.poll(() => page.evaluate((target) => {
          const top = document.getElementById(target)!.getBoundingClientRect().top;
          return top >= document.querySelector("header")!.getBoundingClientRect().bottom - 1 && top < innerHeight * 0.6;
        }, id), { message: id }).toBe(true);
      }
    });

    test("galeria pelo teclado: abre com legenda, fecha com Esc e devolve o foco", async ({ page }) => {
      test.skip(photos === 0, "LP sem galeria");
      await page.goto(path);
      const items = page.locator(".galeria-zoom-item");
      await expect(items).toHaveCount(photos);
      const caption = await page.locator("figcaption").first().textContent();
      await items.first().focus();
      await page.keyboard.press("Enter");
      await expect(page.locator("#lightbox-legenda")).toHaveText(caption!);
      await page.keyboard.press("Escape");
      await expect(page.locator("#lightbox")).toBeHidden();
      await expect(items.first()).toBeFocused();
    });

    test("computador: o WhatsApp flutuante não cobre o conteúdo", async ({ page }) => {
      for (const [width, height] of [[1024, 768], [1440, 900], [1536, 864]]) {
        await page.setViewportSize({ width, height });
        await page.goto(path);
        const fab = (await page.getByRole("button", { name: "Falar no WhatsApp" }).boundingBox())!;
        const edge = await page.locator(".lpe-area").evaluateAll((els) => Math.max(...els.map((el) => el.getBoundingClientRect().right)));
        expect(fab.x).toBeGreaterThanOrEqual(edge);
      }
    });

    test("alto contraste do sistema: o consentimento usa a caixa nativa, sem desenho por cima", async ({ page }) => {
      // Sem rolagem suave: um clique dado enquanto a página rola pode cair fora da opção (RS-02.12-F).
      await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
      await page.goto(path);
      await expect(page.locator("[data-briefing]")).toHaveAttribute("data-form-ready", "");
      await page.locator(".vz-choice").first().click();
      await page.locator('.vz-choice:has(input[value="aberto"])').click();
      const box = page.locator('[name="consentimento"]');
      await expect(box).toHaveCSS("appearance", "auto");
      await box.check();
      expect(await box.evaluate((el) => ["::before", "::after"].map((p) => getComputedStyle(el, p).content))).toEqual(["none", "none"]);
    });

    test("conteúdo visível sem JavaScript", async ({ browser, baseURL }) => {
      const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
      const page = await context.newPage();
      await page.goto(path);
      for (const item of await page.locator(".lpe-item").all()) await expect(item).toHaveCSS("opacity", "1");
      await context.close();
    });
  });
}
