// RS-02.10 — lote 1 (Construção, Reforma e Fibra RJ) no visual aprovado por Marco em 2026-12-22.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");
const LPS = {
  "piscinas-rj": { ids: ["projeto", "alto-padrao", "financiamento", "avaliacao"], legendas: ["Estrutura armada", "Borda infinita", "Deck e área de lazer", "Impermeabilização"] },
  "reforma-rj": { ids: ["revestimentos", "iluminacao-aquecimento", "automacao", "financiamento", "avaliacao"], legendas: 4 },
  "fibra-rj": { ids: ["restauracao", "trincas-acabamento", "pu-gelcoat", "pagamento", "avaliacao"], legendas: 3 },
};
const page = (lp) => read(`src/pages/lp/${lp}.astro`);
// RS-02.11: peça única mais a tabela de serviços.
const form = () => read("src/components/lp/BriefingGuiado.astro") + read("src/components/lp/briefing-servicos.ts");

for (const lp of Object.keys(LPS)) {
  test(`RS-02.10 ${lp}: cobertura aprovada no título, no H1 e na descrição`, () => {
    const src = page(lp);
    // RS-02.10-R: Marco revogou a restrição à Região Metropolitana.
    assert.doesNotMatch(src + form(), /Região Metropolitana|demais localidades/i);
    assert.match(src, /title="[^"]* em Todo o Estado do Rio de Janeiro — Royal Splash"/);
    assert.match(src, /description="[^"]* em todo o Estado do Rio de Janeiro\./);
    assert.match(src, /<h1>[^\n]* em todo o Estado do <em>Rio de Janeiro<\/em><\/h1>/);
    assert.match(src, /pergunta: 'Quais regiões vocês atendem\?', resposta: 'Atendemos todo o Estado do Rio de Janeiro\.'/);
    assert.match(src, /lpe-formulario__apoio">[^\n]*Atendemos todo o Estado do Rio de Janeiro\./);
    assert.ok(src.match(/description="([^"]+)"/)[1].length <= 165);
  });

  test(`RS-02.10 ${lp}: sem promessa ampla de garantia nem texto de visita não aprovado`, () => {
    const src = page(lp);
    assert.doesNotMatch(src, /garantia em estrutura|todas as garantias|garantia total/i);
    assert.doesNotMatch(src + form(), /visita[^.]*(gr[aá]tis|gratuit|sem custo|cobrad|valor)|valor da visita/i);
  });

  test(`RS-02.10 ${lp}: âncoras uma vez cada; hero leva ao formulário`, () => {
    const src = page(lp);
    for (const id of LPS[lp].ids) assert.equal(src.split(`id="${id}"`).length, 2, id);
    const hero = src.slice(src.indexOf(`class="${lp}-hero `), src.indexOf("</section>"));
    assert.deepEqual([...hero.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map((m) => [m[1], m[2]]), [["#avaliacao", "Solicitar avaliação"]]);
    // RS-02.12: "WhatsApp" abre a conversa pela janela do flutuante, nunca o briefing.
    assert.match(hero, /<button type="button" class="[^"]*\babrir-whatsapp-modal\b" data-service-intent="[A-Z_]+">WhatsApp<\/button>/);
  });

  test(`RS-02.10 ${lp}: legendas de etapa ou ambiente, nunca de obra real`, () => {
    const found = [...page(lp).matchAll(/legenda: '([^']+)'/g)].map((m) => m[1]);
    const want = LPS[lp].legendas;
    if (Array.isArray(want)) assert.deepEqual(found, want);
    else { assert.equal(found.length, want); for (const text of found) assert.match(text, /^Etapa típica: /); }
  });
}

test("RS-02.10 fibra: três serviços, alvenaria sob avaliação e regra interna fora do texto público", () => {
  const src = page("fibra-rj");
  assert.match(src, /Restauração, reforma e instalação de piscinas de fibra\. A substituição por uma piscina de alvenaria depende de avaliação técnica\./);
  assert.doesNotMatch(src + form(), /fibra por (outra|fibra)|troca de(?: uma)? piscina de fibra|não anunciamos/i);
  assert.match(form(), /label: "Restauração" \},\s*\{ value: "reforma", label: "Reforma" \},\s*\{ value: "instalacao", label: "Instalação" \}/);
});

test("RS-02.10 construção: a imagem de impermeabilização continua a mesma", () => {
  assert.equal(createHash("sha256").update(readFileSync(new URL("../../src/assets/processo-impermeabilizacao.jpg", import.meta.url))).digest("hex"), "1b112269698cdb4b715b53460588896361adee7b5d89ab77eaad5133498e8388");
  assert.match(page("piscinas-rj"), /processo-impermeabilizacao\.jpg/);
});

test("RS-02.10: o complemento não altera o tema aprovado nem age fora dele", () => {
  const css = read("src/styles/lp-escuro-rj.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/@import [^;]+;/, "");
  for (const [, selector] of css.matchAll(/(?:^|[{}])\s*([^{}@]+?)\s*\{/g)) assert.match(selector, /\.lp-escuro/, selector);
  assert.doesNotMatch(page("vazamento-rj"), /lp-escuro-rj/);
});
