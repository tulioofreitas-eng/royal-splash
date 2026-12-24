import { expect, test } from "@playwright/test";

// RS-02.8 — teclado na galeria e na janela do WhatsApp (componentes compartilhados).
for (const path of ["/lp/vazamento-rj", "/lp/fibra-rj", "/lp/piscinas-rj", "/lp/reforma-rj"]) {
  test(`${path}: janela do WhatsApp prende e devolve o foco`, async ({ page }) => {
    let posts = 0;
    await page.route("**/api/**", (route) => { posts += 1; return route.abort(); });
    await page.goto(path);
    const open = page.locator("#btn-abrir-whatsapp");
    const modal = page.locator("#whatsapp-modal");
    await open.focus();
    await page.keyboard.press("Enter");
    await expect(modal).toBeVisible();
    await expect(page.locator("#wa-nome")).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(page.locator("#wa-enviar")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.locator("#wa-nome")).toBeFocused();
    for (let i = 0; i < 12; i += 1) {
      await page.keyboard.press("Tab");
      expect(await modal.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
    // Clicar no painel tira o foco dos campos; o Tab volta para dentro.
    await page.locator("#wa-modal-title").click();
    await page.keyboard.press("Tab");
    expect(await modal.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();
    await expect(open).toBeFocused();
    await open.click();
    await page.locator("#wa-cancelar").click();
    await expect(modal).toBeHidden();
    await expect(open).toBeFocused();
    expect(posts).toBe(0);
  });
}

for (const path of ["/lp/vazamento-rj", "/lp/fibra", "/lp/corporativo", "/lp/sauna"]) {
  test(`${path}: foto ampliada é diálogo, prende e devolve o foco`, async ({ page }) => {
    await page.goto(path);
    const dialog = page.getByRole("dialog", { name: "Foto ampliada" });
    const close = page.getByRole("button", { name: "Fechar galeria" });
    const second = page.locator(".galeria-zoom-item").nth(1);
    await second.focus();
    await page.keyboard.press("Enter");
    await expect(dialog).toBeVisible();
    await expect(close).toBeFocused();
    for (const key of ["Tab", "Tab", "Shift+Tab"]) {
      await page.keyboard.press(key);
      await expect(close).toBeFocused();
    }
    const box = (await close.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(second).toBeFocused();
    await second.click();
    await page.keyboard.press("Enter");
    await expect(dialog).toBeHidden();
    await expect(second).toBeFocused();
  });
}
