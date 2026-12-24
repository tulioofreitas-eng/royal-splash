import { expect, test } from "@playwright/test";
import { BRIEFINGS } from "../../src/components/lp/briefing-servicos";

// RS-02.11 — padrão aprovado por Marco: clicou, avança sozinho; Voltar mostra a
// resposta marcada e a troca é um clique. Igual em toda LP que usa a peça única.
for (const [slug, servico] of Object.entries(BRIEFINGS)) {
  test(`/lp/${slug}: clicar avança; Voltar mostra a resposta marcada; trocar é um clique`, async ({ page }) => {
    await page.goto(`/lp/${slug}`);
    await expect(page.locator(`[data-${servico.id}-intake-form]`)).toHaveAttribute("data-form-ready", "");
    const step = (n: number) => page.locator(`[data-step="${n}"]`);
    const option = (n: number, i: number) => step(n).locator(".vz-choice").nth(i);
    expect(await step(1).locator("input").count()).toBe(servico.opcoes.length);

    await option(1, 0).click();
    await expect(step(2)).toBeVisible();
    await expect(step(1)).toBeHidden();
    await step(2).locator("[data-step-back]").click();
    await expect(option(1, 0).locator("input")).toBeChecked();

    await option(1, 1).click();
    await expect(step(2)).toBeVisible();
    await expect(option(1, 1).locator("input")).toBeChecked();
    await expect(option(1, 0).locator("input")).not.toBeChecked();

    await option(2, 2).click();
    await expect(step(3)).toBeVisible();
    await step(3).locator("[data-step-back]").click();
    await expect(option(2, 2).locator("input")).toBeChecked();
    // Clicar de novo na mesma resposta também segue adiante.
    await option(2, 2).click();
    await expect(step(3)).toBeVisible();
  });
}
