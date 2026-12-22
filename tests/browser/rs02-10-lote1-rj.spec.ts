// RS-02.10 — lote 1 no navegador: hero, âncoras, galeria, teclado, flutuante e envio em uma etapa.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const LPS = [
  { path: "/lp/piscinas-rj", ids: ["projeto", "alto-padrao", "financiamento", "avaliacao"], photos: 4 },
  { path: "/lp/reforma-rj", ids: ["revestimentos", "iluminacao-aquecimento", "automacao", "financiamento", "avaliacao"], photos: 4 },
  { path: "/lp/fibra-rj", ids: ["restauracao", "trincas-acabamento", "pu-gelcoat", "pagamento", "avaliacao"], photos: 3 },
];

for (const { path, ids, photos } of LPS) {
  test.describe(path, () => {
    test("CTA do hero cabe acima do aviso de medição, sem rolagem lateral", async ({ page }) => {
      for (const [width, height, limit] of [[320, 568, 293], [375, 667, 411], [390, 844, 588]]) {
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

    test("erros, envio único, confirmação e um só intake_created", async ({ page }) => {
      const bodies: Record<string, unknown>[] = [];
      await page.route("**/api/site-lead", (route) => {
        bodies.push(route.request().postDataJSON());
        return route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ ok: true, replay: false, protocol: "MTM-TESTE" }) });
      });
      await page.goto(path);
      const submit = page.locator("[data-submit-btn]");
      await submit.click();
      await expect(page.locator('[data-error-for="nome"]')).not.toBeEmpty();
      await expect(page.locator('[data-error-for="consentimento"]')).not.toBeEmpty();
      expect(bodies).toHaveLength(0);
      await page.locator('[name="nome"]').fill("Teste Local");
      await page.locator('[name="telefone"]').fill("(21) 98765-4321");
      await page.locator('[name="cidade"]').fill("Niterói");
      await page.locator('[name="necessidade"]').fill("Instalação");
      await page.locator('[name="prazo"]').selectOption("aberto");
      await page.locator('[name="consentimento"]').check();
      await submit.click();
      await expect(page.locator("[data-success-state]")).toBeVisible();
      expect(bodies).toHaveLength(1);
      expect(JSON.stringify(bodies[0])).toContain("Instalação");
      expect(await page.evaluate(() => ((window as unknown as { dataLayer?: { event?: string }[] }).dataLayer ?? []).filter((e) => e.event === "intake_created").length)).toBeLessThanOrEqual(1);
      const axe = await new AxeBuilder({ page }).include("main").analyze();
      expect(axe.violations.map((v) => v.id)).toEqual([]);
    });

    test("alto contraste do sistema: o consentimento usa a caixa nativa, sem desenho por cima", async ({ page }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await page.goto(path);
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
