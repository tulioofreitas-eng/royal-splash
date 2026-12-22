import { expect, test, type Page } from "@playwright/test";
import { BRIEFINGS } from "../../src/components/lp/briefing-servicos";

// RS-02.11-F — no celular, o WhatsApp flutuante sai enquanto o briefing está na tela.
// Percorre de uma tela antes do briefing até o fim da página, de 24 em 24 px, e confere cada opção, campo e botão do briefing.
const PHONES = [[320, 568], [375, 667], [390, 844], [430, 932]] as const;

const sweep = (page: Page) =>
  page.evaluate(async () => {
    const fab = document.querySelector<HTMLElement>("#btn-abrir-whatsapp")!;
    const card = document.querySelector<HTMLElement>("#avaliacao .lpe-formulario")!;
    const frame = () => new Promise<void>((done) => requestAnimationFrame(() => setTimeout(done)));
    const max = document.documentElement.scrollHeight - innerHeight;
    const covered = new Set<string>();
    let inside = 0, outside = 0, wrong = 0;
    const start = Math.max(0, Math.floor(scrollY + card.getBoundingClientRect().top - innerHeight - 120));
    for (let y = start; ; y = Math.min(max, y + 24)) {
      scrollTo({ top: y, behavior: "instant" });
      await frame();
      await frame();
      const box = card.getBoundingClientRect();
      const onScreen = box.bottom > 0 && box.top < innerHeight;
      const visible = fab.checkVisibility();
      if (onScreen) inside++; else outside++;
      // Encostado na borda (menos de 1 px) o navegador pode contar como dentro ou fora.
      const onEdge = Math.abs(box.bottom) < 1 || Math.abs(box.top - innerHeight) < 1;
      if (visible === onScreen && !onEdge) wrong++;
      if (visible) {
        const f = fab.getBoundingClientRect();
        for (const control of card.querySelectorAll<HTMLElement>(".vz-choice, input:not([type=radio]), textarea, button, a")) {
          if (!control.checkVisibility()) continue;
          const c = control.getBoundingClientRect();
          if (c.left < f.right && c.right > f.left && c.top < f.bottom && c.bottom > f.top) covered.add(control.textContent!.trim() || control.id);
        }
      }
      if (y >= max) return { covered: [...covered], inside, outside, wrong };
    }
  });

for (const [slug, servico] of Object.entries(BRIEFINGS)) {
  for (const [width, height] of PHONES) {
    test(`/lp/${slug} ${width}px: o flutuante nunca cobre o briefing e volta fora dele`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height });
      await page.goto(`/lp/${slug}`);
      await expect(page.locator(`[data-${servico.id}-intake-form]`)).toHaveAttribute("data-form-ready", "");
      await expect(page.locator("#btn-abrir-whatsapp")).toBeVisible();
      for (const step of [1, 2, 3]) {
        const seen = await sweep(page);
        expect(seen.covered, `passo ${step}`).toEqual([]);
        expect(seen.wrong, `passo ${step}`).toBe(0);
        expect(seen.inside).toBeGreaterThan(0);
        expect(seen.outside).toBeGreaterThan(0);
        if (step < 3) {
          await page.locator(`[data-step="${step}"] .vz-choice`).first().click();
          await expect(page.locator(`[data-step="${step + 1}"]`)).toBeVisible();
        }
      }
    });
  }
}

test("no computador o flutuante continua visível com o briefing na tela", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/lp/vazamento-rj");
  await page.locator("#avaliacao").scrollIntoViewIfNeeded();
  await expect(page.locator("html")).toHaveAttribute("data-briefing-na-tela", "");
  await expect(page.locator("#btn-abrir-whatsapp")).toBeVisible();
});
