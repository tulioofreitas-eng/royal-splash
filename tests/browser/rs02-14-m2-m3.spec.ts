import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// RS-02.14-M2/M3. Dados fictícios; toda chamada a /api é respondida pelo próprio teste.
const RJ = ["piscinas-rj", "reforma-rj", "fibra-rj", "vazamento-rj"];
const MOBILE = "(21) 98765-4321";

const watch = async (page: Page) => {
  const calls: Array<{ path: string; body: any }> = [];
  await page.addInitScript(() => {
    (window as any).__opened = [];
    window.open = ((url?: string | URL) => ((window as any).__opened.push(String(url ?? "")), null)) as typeof window.open;
  });
  await page.route("**/api/**", (route) => {
    calls.push({ path: new URL(route.request().url()).pathname, body: route.request().postDataJSON() });
    return route.fulfill({ status: 201, json: { ok: true, caseId: "caso-ficticio", protocol: "T-1", replay: false } });
  });
  return {
    leads: () => calls.filter(({ path }) => path === "/api/site-lead").map(({ body }) => body),
    calls,
    opened: () => page.evaluate(() => (window as any).__opened as string[]),
    events: () => page.evaluate(() => ((window as any).dataLayer ?? []).map((entry: any) => entry?.event).filter((event: string) => /whatsapp_click|intake_created/.test(event ?? ""))),
  };
};
const openModal = async (page: Page, slug: string, phone: string) => {
  await page.goto(`/lp/${slug}`);
  await page.locator("#btn-abrir-whatsapp").click();
  await page.locator("#wa-nome").fill("Teste Local");
  await page.locator("#wa-telefone").fill(phone);
  await page.locator("#wa-consentimento").check();
};

for (const slug of RJ) {
  test(`M3 /lp/${slug}: an invalid phone sends nothing, opens nothing and can be corrected`, async ({ page }) => {
    const seen = await watch(page);
    await openModal(page, slug, "abc");
    const phone = page.locator("#wa-telefone");

    for (const invalid of ["abc", "1234567", "98765-4321", "(00) 00000-0000", "21 98765-4321 ramal 3"]) {
      await phone.fill(invalid);
      await page.locator("#wa-enviar").click();
      await expect(page.locator("#wa-erro")).toHaveText("Confira o telefone com DDD. Exemplo: (21) 98765-4321.");
      await expect(phone).toBeFocused();
      await expect(phone).toHaveAttribute("aria-invalid", "true");
      await expect(phone).toHaveValue(invalid);
    }
    await expect(page.locator("#wa-nome")).toHaveValue("Teste Local");
    await expect(page.locator("#wa-consentimento")).toBeChecked();
    expect(seen.calls).toEqual([]);
    expect(await seen.opened()).toEqual([]);
    expect(await seen.events()).toEqual([]);

    await phone.fill("+55 21 98765-4321");
    await page.locator("#wa-enviar").click();
    await expect.poll(() => seen.leads().length).toBe(1);
    expect(seen.leads()[0]).toMatchObject({ name: "Teste Local", phone: MOBILE, consent: true, source: "site", pageRef: `/lp/${slug}` });
    expect(seen.leads()[0].attribution).toBeUndefined();
    expect((await seen.opened())[0]).toContain("wa.me/5521982590643");
    await expect(page.locator("#whatsapp-modal")).toBeHidden();
    await expect(phone).not.toHaveAttribute("aria-invalid", /.*/);
  });
}

test("M3: the same number with and without +55 is one request, not two", async ({ page }) => {
  const seen = await watch(page);
  await openModal(page, "reforma-rj", "21987654321");
  for (const typed of ["21987654321", "+55 21 98765-4321", "021 98765-4321"]) {
    if (!(await page.locator("#whatsapp-modal").isVisible())) await page.locator("#btn-abrir-whatsapp").click();
    await page.locator("#wa-telefone").fill(typed);
    await page.locator("#wa-enviar").click();
  }
  await expect.poll(() => seen.leads().length).toBe(3);
  expect(new Set(seen.leads().map(({ submissionRef }) => submissionRef)).size).toBe(1);
  expect(new Set(seen.leads().map(({ phone }) => phone))).toEqual(new Set([MOBILE]));
});

test("M3: consent stays mandatory with a valid phone", async ({ page }) => {
  const seen = await watch(page);
  await openModal(page, "fibra-rj", MOBILE);
  await page.locator("#wa-consentimento").uncheck();
  await page.locator("#wa-enviar").click();
  await expect(page.locator("#wa-erro")).toHaveText("Confirme que leu a Política de Privacidade.");
  expect(seen.calls).toEqual([]);
});

test("M3: the phone error is announced and has no accessibility violation", async ({ page }) => {
  await watch(page);
  await openModal(page, "piscinas-rj", "abc");
  await page.keyboard.press("Tab");
  await page.locator("#wa-enviar").press("Enter");
  await expect(page.locator("#wa-telefone")).toHaveAccessibleDescription("Confira o telefone com DDD. Exemplo: (21) 98765-4321.");
  expect((await new AxeBuilder({ page }).include("#whatsapp-modal").analyze()).violations).toEqual([]);
});

for (const slug of ["fibra", "vazamento-rj"]) {
  test(`M3 /lp/${slug}: the guided form applies the same rule`, async ({ page }) => {
    const seen = await watch(page);
    await page.goto(`/lp/${slug}`);
    await expect(page.locator("[data-briefing]")).toHaveAttribute("data-form-ready", "");
    for (const step of [1, 2]) {
      await page.locator(`[data-step="${step}"] .vz-choice`).first().click();
      await expect(page.locator(`[data-step="${step + 1}"]`)).toHaveClass(/is-current/);
      await page.waitForTimeout(450);
    }
    await page.fill("[name=nome]", "Teste Local");
    await page.fill("[name=cidade]", "Petrópolis");
    await page.check("[name=consentimento]");
    for (const invalid of ["abc", "(20) 98765-4321", "(21) 88765-4321"]) {
      await page.fill("[name=telefone]", invalid);
      await page.click("[data-submit-btn]");
      await expect(page.locator('[data-error-for="telefone"]')).toHaveText("Formato de telefone inválido.");
      await expect(page.locator("[name=telefone]")).toBeFocused();
    }
    expect(seen.leads()).toEqual([]);
    await page.fill("[name=telefone]", "021 98765-4321");
    await page.click("[data-submit-btn]");
    await expect(page.locator("[data-success-state]")).toBeVisible();
    expect(seen.leads()).toHaveLength(1);
    expect(seen.leads()[0]).toMatchObject({ phone: MOBILE, consent: true, pageRef: `/lp/${slug}` });
  });
}

// O Chromium de teste esconde a barra de rolagem; aqui o espaço dela é tirado da página.
for (const [route, blocks, neighbour] of [
  ["/", [".home-manifesto p", ".home-final h2"], ".hn h2"],
  ["/servicos", [".ip-hero--split .ip-hero__inner h1"], ".ip-band h2"],
] as const) {
  test(`M2 ${route}: text starts on the same line as the next sections, with and without scrollbar`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of [390, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      for (const bar of [0, 15]) {
        await page.addStyleTag({ content: `html{margin-right:${bar}px!important}` });
        const left = (selector: string) => page.locator(selector).first().evaluate((el) => el.getBoundingClientRect().left);
        for (const block of blocks) {
          await expect.poll(async () => Math.abs((await left(block)) - (await left(neighbour))), { message: `${block} ${width}px, barra ${bar}px` }).toBeLessThan(0.6);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      }
    }
  });
}
