import { expect, test } from "@playwright/test";

// RS-02.14-M1. Dados fictícios; qualquer chamada a /api é bloqueada antes de sair do navegador.
const OLD_LINK = "/obrigado?lead=1&nome=Teste%20Local&telefone=21900000000&email=teste%40exemplo.invalid";

test("old /obrigado link never sends a contact on open, reload or back, and cleans the URL", async ({ page }) => {
  const calls: string[] = [];
  await page.route("**/api/**", (route) => {
    calls.push(new URL(route.request().url()).pathname);
    return route.abort();
  });

  await page.goto(OLD_LINK);
  await expect(page.getByRole("heading", { level: 1, name: "Recebemos sua solicitação!" })).toBeVisible();
  await expect.poll(() => new URL(page.url()).search).toBe("");
  await page.reload();
  await page.goto("/sobre");
  await page.goBack();
  await page.waitForLoadState("networkidle");

  expect(calls).toEqual([]);
  expect(new URL(page.url()).search).toBe("");
  await expect(page.locator('main a[href*="wa.me"]')).toBeVisible();
});

test("landing pages no longer set the five-minute campaign cookie", async ({ page, context }) => {
  await page.route("**/api/**", (route) => route.abort());
  for (const slug of ["corporativo", "fibra-rj", "reparo-subaquatico", "vazamento-rj"]) {
    await page.goto(`/lp/${slug}`);
    expect((await context.cookies()).filter(({ name }) => name === "mtm_campanha")).toEqual([]);
  }
});
