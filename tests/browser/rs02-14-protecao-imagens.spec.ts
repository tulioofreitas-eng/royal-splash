import { expect, test } from "@playwright/test";

// RS-02.14-C4: sobre foto, o menu de contexto e o arraste são cancelados; fora dela, seguem normais.
const PAGES = ["/", "/sobre", "/metodo-royal", "/servicos", "/corporativo", "/obrigado", ...["corporativo", "fibra", "fibra-rj", "lazer", "piscinas", "piscinas-rj", "reforma", "reforma-rj", "reparo-subaquatico", "sauna", "troca-subaquatica", "vazamento", "vazamento-rj"].map((lp) => `/lp/${lp}`)];

for (const path of PAGES) {
  test(`${path}: menu de contexto e arraste cancelados sobre todas as imagens, normais nos links`, async ({ page }) => {
    await page.goto(path);
    const result = await page.evaluate(() => {
      const cancelled = (el: Element, type: string) => !el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));
      const media = [...document.querySelectorAll("img,video")];
      const link = [...document.querySelectorAll("a[href]")].find((a) => !a.querySelector("img,video"))!;
      return {
        media: media.length,
        open: media.filter((el) => !cancelled(el, "contextmenu") || !cancelled(el, "dragstart")).length,
        link: cancelled(link, "contextmenu"),
        fileLinks: document.querySelectorAll('a[download], a[href$=".jpg"], a[href$=".png"], a[href$=".webp"]').length,
      };
    });
    expect(result.media).toBeGreaterThan(0);
    expect(result).toMatchObject({ open: 0, link: false, fileLinks: 0 });
  });
}

test("clique com o botão direito em uma foto visível é cancelado, inclusive com texto por cima", async ({ page }) => {
  await page.goto("/sobre");
  await page.evaluate(() => {
    (window as any).menus = [];
    window.addEventListener("contextmenu", (e) => (window as any).menus.push(e.defaultPrevented));
  });
  const photo = page.locator(".ip-hero__pano img");
  await photo.scrollIntoViewIfNeeded();
  await photo.click({ button: "right" });
  await page.locator("h1").click({ button: "right" });
  const box = (await photo.boundingBox())!;
  await page.evaluate(({ x, y }) => {
    const cover = document.createElement("div");
    cover.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:80px;height:80px;z-index:9999`;
    document.body.append(cover);
  }, box);
  await page.mouse.click(box.x + 20, box.y + 20, { button: "right" });
  expect(await page.evaluate(() => (window as any).menus)).toEqual([true, false, true]);
});
