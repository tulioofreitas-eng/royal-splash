import { expect, test } from "@playwright/test";

// RS-02.13-F (T3) — três itens reais: nunca sobra um sozinho ao lado de um buraco.
for (const path of ["/lp/reforma", "/lp/reparo-subaquatico"]) {
  for (const width of [320, 375, 390, 430, 768, 834, 1024, 1280, 1440]) {
    test(`${path} ${width} px: três serviços equilibrados, sem quarto cartão nem sobra`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const grid = page.locator("section", { has: page.getByRole("heading", { name: "Nossos Serviços" }) }).locator(".lpe-grade");
      await expect(grid.locator("> li")).toHaveCount(3);
      const boxes = await grid.evaluate((el) => [...el.children].map((li) => {
        const r = li.getBoundingClientRect(), y = (s: string) => Math.round(li.querySelector(s)!.getBoundingClientRect().top);
        return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h3: y("h3"), p: y("p"), overflow: li.scrollWidth > li.clientWidth + 1 };
      }));
      const full = await grid.evaluate((el) => Math.round(el.getBoundingClientRect().width));
      expect(boxes.some((b) => b.overflow)).toBe(false);
      if (width >= 1024) {
        for (const key of ["y", "h3", "p", "w"] as const) expect(Math.max(...boxes.map((b) => b[key])) - Math.min(...boxes.map((b) => b[key])), key).toBeLessThanOrEqual(1);
      } else {
        expect(new Set(boxes.map((b) => b.x)).size).toBe(1);
        for (const b of boxes) expect(b.w).toBe(full);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    });
  }
}
