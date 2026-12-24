import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// RS-02.13-F (T2) — no Reparo Subaquático a pessoa diz onde fica a piscina. O pedido nunca
// presume residencial: sem resposta, não há envio.
const PATH = "/lp/reparo-subaquatico";
const local = (page: Page, value: string) => page.locator(`.vz-choice:has(input[name="local"][value="${value}"])`);
const openContact = async (page: Page) => {
  const posts: any[] = [];
  await page.route("**/api/site-lead", (route) => { posts.push(route.request().postDataJSON()); return route.fulfill({ status: 201, json: { ok: true, replay: false, caseId: "c1", protocol: "P1" } }); });
  await page.goto(PATH);
  await expect(page.locator("[data-briefing]")).toHaveAttribute("data-form-ready", "");
  for (const step of [1, 2]) { await page.locator(`[data-step="${step}"] .vz-choice`).first().click(); await expect(page.locator(`[data-step="${step + 1}"]`)).toHaveClass(/is-current/); await page.waitForTimeout(450); }
  await page.locator('[name="nome"]').fill("Teste Local");
  await page.locator('[name="telefone"]').fill("(21) 98765-4321");
  await page.locator('[name="cidade"]').fill("Petrópolis");
  await page.locator('[name="consentimento"]').check();
  return posts;
};

test("sem dizer onde fica a piscina não há envio, e o erro leva à pergunta", async ({ page }) => {
  const posts = await openContact(page);
  await expect(page.locator('[name="local"]:checked')).toHaveCount(0);
  await page.locator("[data-submit-btn]").click();
  await expect(page.locator('[data-error-for="local"]')).toHaveText("Escolha onde fica a piscina.");
  await expect(page.locator('[name="local"]').first()).toBeFocused();
  expect(posts).toHaveLength(0);
  await local(page, "corporativo_institucional").click();
  await expect(page.locator('[data-error-for="local"]')).toHaveText("");
  await expect(page.locator('[data-step="3"]')).toHaveClass(/is-current/);
});

for (const [value, label] of [["residencial", "Residência particular"], ["corporativo_institucional", "Clube, hotel, condomínio ou empresa"]]) {
  test(`${label}: um envio, um POST, contexto ${value}`, async ({ page }) => {
    const posts = await openContact(page);
    await expect(local(page, value)).toHaveText(label);
    await local(page, value === "residencial" ? "corporativo_institucional" : "residencial").click();
    await local(page, value).dblclick();
    await page.locator("[data-submit-btn]").dblclick();
    await expect(page.locator("[data-success-state]")).toBeVisible();
    expect(posts).toHaveLength(1);
    expect(posts[0].projectContext).toBe(value);
    expect(posts[0].pageRef).toBe(PATH);
    expect(Object.keys(posts[0]).sort()).toEqual(["city", "consent", "consentCapturedAt", "name", "pageRef", "phone", "policyRef", "projectContext", "projectNeed", "source", "submissionRef", "timeline"]);
  });
}

test("só com o teclado, Voltar guarda a resposta e o pedido novo começa sem ela", async ({ page }) => {
  await openContact(page);
  await page.locator('[name="cidade"]').focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  await expect(page.locator('[name="local"]:checked')).toHaveValue("corporativo_institucional");
  await page.locator('[data-step="3"] [data-step-back]').click();
  await page.waitForTimeout(450);
  await page.locator('[data-step="2"] [data-step-next]').click();
  await expect(page.locator('[name="local"]:checked')).toHaveValue("corporativo_institucional");
  await page.locator("[data-submit-btn]").click();
  await page.locator("[data-close-success]").click();
  await expect(page.locator('[name="local"]:checked')).toHaveCount(0);
});

for (const width of [320, 390, 1280]) {
  test(`${width} px: a pergunta cabe, tem 44 px de toque e axe limpo`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await openContact(page);
    await page.locator("[data-submit-btn]").click();
    for (const box of await page.locator('.vz-choice:has([name="local"])').evaluateAll((els) => els.map((el) => { const r = el.getBoundingClientRect(); return { h: r.height, right: r.right }; }))) {
      expect(box.h).toBeGreaterThanOrEqual(44);
      expect(box.right).toBeLessThanOrEqual(width);
    }
    expect((await new AxeBuilder({ page }).include("#orcamento").analyze()).violations.map((v) => v.id)).toEqual([]);
  });
}
