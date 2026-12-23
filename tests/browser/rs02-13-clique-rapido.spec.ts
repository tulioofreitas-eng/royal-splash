import { expect, test, type Page } from "@playwright/test";
import { BRIEFINGS } from "../../src/components/lp/briefing-servicos";

// RS-02.13 — clicar logo depois da resposta anterior nunca se perde, e um clique duplo nunca
// responde a pergunta seguinte. A pessoa mira onde a opção está e o clique chega 100 ms depois.
// RS-02.13-F (T1): vale para as 12 LPs.
const LPS = Object.keys(BRIEFINGS);
const centre = async (page: Page, step: number, i: number) => {
  const box = (await page.locator(`[data-step="${step}"] .vz-choice`).nth(i).boundingBox())!;
  return [box.x + box.width / 2, box.y + box.height / 2] as const;
};
const open = async (page: Page, slug: string, inPlace: boolean) => {
  await page.goto(`/lp/${slug}`);
  await expect(page.locator("[data-briefing]")).toHaveAttribute("data-form-ready", "");
  // Com o briefing já no lugar, a pergunta seguinte aparece exatamente embaixo do ponteiro.
  await page.locator(inPlace ? "[data-briefing]" : '[data-step="1"] .vz-choices').evaluate((el, block) => el.scrollIntoView({ block: block as ScrollLogicalPosition, behavior: "instant" }), inPlace ? "start" : "center");
};
const state = (page: Page) => page.evaluate(() => ({
  step: document.querySelector<HTMLElement>("[data-step].is-current")!.dataset.step,
  first: [...document.querySelectorAll<HTMLInputElement>('[data-step="1"] input')].findIndex((i) => i.checked),
  second: [...document.querySelectorAll<HTMLInputElement>('[data-step="2"] input')].findIndex((i) => i.checked),
}));

for (const slug of LPS) {
  for (const [width, height] of [[390, 844], [1280, 800]]) {
    test(`/lp/${slug} ${width} px: clique rápido na pergunta seguinte vale, e vale a opção clicada`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      for (const [i, wait] of [0, 60, 120, 250, 450].entries()) {
        await open(page, slug, false);
        await page.mouse.click(...(await centre(page, 1, 0)));
        await expect(page.locator('[data-step="2"]')).toHaveClass(/is-current/);
        await page.waitForTimeout(wait);
        const target = await centre(page, 2, i % 3);
        await page.waitForTimeout(100);
        await page.mouse.click(...target, { delay: 60 });
        await expect.poll(() => state(page), { message: `${wait} ms` }).toEqual({ step: "3", first: 0, second: i % 3 });
      }
    });

    for (const inPlace of [false, true]) {
      test(`/lp/${slug} ${width} px: clique duplo${inPlace ? " com o briefing já no lugar" : ""} não responde a pergunta seguinte`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        for (const [i, gap] of [120, 190, 250, 350].entries()) {
          await open(page, slug, inPlace);
          await page.mouse.move(...(await centre(page, 1, i % 3)));
          await page.mouse.down(); await page.mouse.up();
          await page.waitForTimeout(gap);
          await page.mouse.down({ clickCount: 2 }); await page.mouse.up({ clickCount: 2 });
          await page.waitForTimeout(450);
          expect(await state(page), `${gap} ms`).toEqual({ step: "2", first: i % 3, second: -1 });
        }
      });
    }
  }

  test.describe("toque", () => {
    test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
    test(`/lp/${slug}: dois toques seguidos no mesmo ponto respondem uma pergunta; o toque seguinte vale`, async ({ page }) => {
      for (const inPlace of [false, true]) {
        await open(page, slug, inPlace);
        const point = await centre(page, 1, 1);
        await page.touchscreen.tap(...point);
        await page.waitForTimeout(200);
        await page.touchscreen.tap(...point);
        await page.waitForTimeout(450);
        expect(await state(page)).toEqual({ step: "2", first: 1, second: -1 });
        await page.touchscreen.tap(...(await centre(page, 2, 2)));
        await expect.poll(() => state(page)).toEqual({ step: "3", first: 1, second: 2 });
      }
    });
  });
}

for (const slug of LPS) {
  test(`/lp/${slug}: clique duplo em Continuar ou Voltar anda um passo só, e as respostas ficam`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const double = async (step: number, button: string) => { await page.waitForTimeout(450); await page.locator(`[data-step="${step}"] ${button}`).dblclick({ delay: 20 }); await page.waitForTimeout(450); };
    await open(page, slug, true);
    await page.locator('[data-step="1"] .vz-choice').nth(1).click();
    await expect(page.locator('[data-step="2"]')).toHaveClass(/is-current/);
    await page.waitForTimeout(450);
    await page.locator('[data-step="2"] .vz-choice').nth(2).click();
    await expect(page.locator('[data-step="3"]')).toHaveClass(/is-current/);
    await double(3, "[data-step-back]");
    expect(await state(page)).toEqual({ step: "2", first: 1, second: 2 });
    await double(2, "[data-step-back]");
    expect(await state(page)).toEqual({ step: "1", first: 1, second: 2 });
    await double(1, "[data-step-next]");
    expect(await state(page)).toEqual({ step: "2", first: 1, second: 2 });
    await double(2, "[data-step-next]");
    expect(await state(page)).toEqual({ step: "3", first: 1, second: 2 });
  });
}
