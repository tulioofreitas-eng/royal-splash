import { expect, test } from "@playwright/test";

const routes = [
  "/lp/corporativo",
  "/lp/fibra",
  "/lp/lazer",
  "/lp/piscinas",
  "/lp/reforma",
  "/lp/sauna",
  "/lp/vazamento",
];

const geographicServiceScope =
  /Rio\s+de\s+Janeiro|todo\s+o\s+Rio|todo\s+o\s+estado\s+do\s+Rio|Atendimento\s+em\s+todo|Atendemos\s+em\s+todo|Barra,\s*Zona\s+Sul|Zona\s+Sul,\s*Barra|Recreio,\s*Niterói/i;

// RS-02.11-F: única menção autorizada por Marco. Sai do texto só quando está escrita
// exatamente assim; qualquer outra forma, ou outra região, continua reprovando.
const officialCoverage = "Atendemos todo o Estado do Rio de Janeiro.";
const withoutOfficialCoverage = (text: string) =>
  text.replace(/\s+/g, " ").split(officialCoverage).join(" ");

test("only the exact official coverage sentence is accepted", () => {
  expect(withoutOfficialCoverage(`Piscinas. ${officialCoverage} Fale conosco.`)).not.toMatch(geographicServiceScope);
  expect(withoutOfficialCoverage("Atendemos todo o\n   Estado do Rio de Janeiro.")).not.toMatch(geographicServiceScope);
  for (const other of [
    "Atendemos todo o Estado do Rio de Janeiro",
    "atendemos todo o estado do Rio de Janeiro.",
    "Atendemos em todo o Estado do Rio de Janeiro.",
    "Atendimento em todo o Rio",
    "Piscinas no Rio de Janeiro",
    "Barra, Zona Sul",
    "Recreio, Niterói",
    `${officialCoverage} Também na Barra, Zona Sul.`,
  ]) {
    expect(withoutOfficialCoverage(other), other).toMatch(geographicServiceScope);
  }
});

for (const route of routes) {
  test(`${route} suppresses unverified geographic service scope`, async ({
    page,
  }) => {
    const response = await page.goto(route);

    expect(response).not.toBeNull();
    expect(response?.ok()).toBe(true);

    expect(withoutOfficialCoverage(await page.title())).not.toMatch(
      geographicServiceScope,
    );

    const description = page.locator(
      'meta[name="description"]',
    );

    await expect(description).toHaveCount(1);
    expect(
      withoutOfficialCoverage((await description.getAttribute("content")) ?? ""),
    ).not.toMatch(geographicServiceScope);

    expect(
      withoutOfficialCoverage((await page.locator("body").textContent()) ?? ""),
    ).not.toMatch(geographicServiceScope);

    const structuredData = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();

    for (const raw of structuredData) {
      const parsed = JSON.parse(raw);

      expect(parsed).not.toHaveProperty(
        "areaServed",
      );

      if (
        typeof parsed.description === "string"
      ) {
        expect(withoutOfficialCoverage(parsed.description)).not.toMatch(
          geographicServiceScope,
        );
      }
    }
  });
}

test("/lp/vazamento does not attribute editorial media to an unverified geography", async ({
  page,
}) => {
  const response = await page.goto(
    "/lp/vazamento",
  );

  expect(response).not.toBeNull();
  expect(response?.ok()).toBe(true);

  const heroImage = page.locator(
    'img[alt^="Inspeção de vazamento em piscina"]',
  );

  await expect(heroImage).toHaveCount(1);

  await expect(heroImage).toHaveAttribute(
    "alt",
    "Inspeção de vazamento em piscina",
  );
});
