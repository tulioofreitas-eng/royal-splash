import { expect, test } from "@playwright/test";
import { ROYAL_EMPRESA } from "../../src/seo/royal-schema.ts";

const routes = [
  "/lp/corporativo",
  "/lp/fibra",
  "/lp/lazer",
  "/lp/piscinas",
  "/lp/reforma",
  "/lp/sauna",
  "/lp/vazamento",
];

for (const route of routes) {
  test(`${route} publishes only the authorized business address`, async ({
    page,
  }) => {
    const response = await page.goto(route);

    expect(response).not.toBeNull();
    expect(response?.ok()).toBe(true);

    const structuredData = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();

    for (const raw of structuredData) {
      const parsed = JSON.parse(raw);

      // SEO-FIX-01: o único endereço publicável é o do Perfil do Google da Royal.
      for (const node of parsed["@graph"] ?? [parsed]) {
        if (node.address === undefined) continue;
        expect(node.address).toEqual(ROYAL_EMPRESA.address);
      }

      expect(parsed).not.toHaveProperty("addressRegion");
      expect(parsed).not.toHaveProperty("addressCountry");
    }
  });
}
