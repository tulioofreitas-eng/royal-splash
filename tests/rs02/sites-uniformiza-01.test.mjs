import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { BRIEFINGS, mensagemDaPagina } from "../../src/components/lp/briefing-servicos.ts";

const read = (path) => readFileSync(path, "utf8");
const LPS = readdirSync("src/pages/lp").map((file) => file.replace(/\.astro$/, ""));

test("SITES-UNIFORMIZA-01: as 13 LPs têm nome para a origem e o resumo do WhatsApp", () => {
  assert.equal(LPS.length, 13);
  for (const slug of LPS) {
    const { pagina } = BRIEFINGS[slug];
    assert.equal(mensagemDaPagina(`/lp/${slug}`), `Olá! Vim pela página de ${pagina} da Royal Splash e quero conversar sobre meu projeto.`);
    assert.equal(mensagemDaPagina(`/lp/${slug}/`), mensagemDaPagina(`/lp/${slug}`));
    assert.match(read(`src/pages/lp/${slug}.astro`), /<BotaoWhatsapp\b/);
  }
  assert.equal(new Set(LPS.map((slug) => BRIEFINGS[slug].pagina)).size, 13);
  for (const fora of ["/", "/obrigado", "/lp/nao-existe"]) assert.equal(mensagemDaPagina(fora), undefined);
});

test("SITES-UNIFORMIZA-01: o fim do briefing é medido e o rodapé das LPs usa o ano corrente", () => {
  assert.match(read("src/components/lp/BriefingGuiado.astro"), /window\.open\(url, "_blank"\);[\s\S]{0,200}new CustomEvent\("site:whatsapp-handoff-initiated"\)/);
  for (const file of ["src/components/LPFooter.astro", "src/components/lp/LPFooterEscuro.astro"]) {
    assert.match(read(file), /© \{new Date\(\)\.getFullYear\(\)\} Royal Splash/);
    assert.doesNotMatch(read(file), /© 20\d\d/);
  }
});
