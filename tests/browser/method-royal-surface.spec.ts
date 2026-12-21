import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const viewports = [
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1440, height: 1000 },
];

async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
}

test.describe("Método Royal page closure R1", () => {
  // RS-02: six official stages (Entender, Conceber, Integrar, Conduzir, Executar, Entregar).
  // The four existing images stay on the stages they illustrate; Integrar and Conduzir are text only.
  test("maps the six official method stages in sequence", async ({ page }) => {
    await page.goto("/metodo-royal");

    const expected = [
      ["01", "Entender antes de propor", /Conversa de entendimento do projeto/],
      ["02", "Conceber uma solução para cada contexto", /planta, materiais, régua de medição e calculadora/],
      ["03", "Integrar antes de fragmentar", null],
      ["04", "Conduzir com clareza", null],
      ["05", "Executar com responsabilidade", /Construção de piscina com acompanhamento técnico, capacete e tablet/],
      ["06", "Entregar o que foi prometido", /Inspeção final de piscina concluída/],
    ] as const;

    for (const [number, heading, alt] of expected) {
      const step = page.locator(`[data-method-step="${number}"]`);
      await expect(step.getByRole("heading", { level: 3, name: heading })).toBeVisible();
      if (alt) await expect(step.getByRole("img", { name: alt })).toBeVisible();
      else await expect(step.locator("img")).toHaveCount(0);
    }
  });

  test("shows the six-stage process heading without overflow on desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/metodo-royal");
    const heading = page.getByRole("heading", { level: 2, name: "Entender → Conceber → Integrar → Conduzir → Executar → Entregar" });
    await expect(heading).toBeVisible();
    expect(await heading.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  });

  test("preserves responsive integrity, intrinsic image ratios and natural scroll", async ({ page }) => {
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto("/metodo-royal");
      await expectNoHorizontalOverflow(page);
      expect(await page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight)).toBe(true);

      const imageResults = await page.locator(".method-depth > li > img").evaluateAll((images) => images.map((image) => {
        const img = image as HTMLImageElement;
        const renderedRatio = img.getBoundingClientRect().width / img.getBoundingClientRect().height;
        const intrinsicRatio = img.naturalWidth / img.naturalHeight;
        return { complete: img.complete, naturalWidth: img.naturalWidth, ratioDelta: Math.abs(renderedRatio - intrinsicRatio) };
      }));

      expect(imageResults).toHaveLength(4);
      for (const result of imageResults) {
        expect(result.complete).toBe(true);
        expect(result.naturalWidth).toBeGreaterThan(0);
        expect(result.ratioDelta).toBeLessThan(0.01);
      }
    }
  });

  test("has no serious or critical axe violations and preserves preview indexing safety", async ({ page }) => {
    await page.goto("/metodo-royal");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /nofollow/);

    const scan = await new AxeBuilder({ page }).analyze();
    expect(scan.violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
  });

  test("loads without broken images or console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/metodo-royal");
    await page.waitForLoadState("networkidle");
    expect(await page.locator(".method-depth img").evaluateAll((images) => images.filter((image) => !(image as HTMLImageElement).complete || (image as HTMLImageElement).naturalWidth === 0).length)).toBe(0);
    expect(errors).toEqual([]);
  });
});
