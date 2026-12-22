// RS-02.10 — lote 1 (Construção, Reforma e Fibra RJ) no visual aprovado por Marco em 2026-12-22.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");
const LPS = {
  "piscinas-rj": { form: "PiscinasRJ", script: "71444a57c166d2154c74b5c43708b32d982f0cff93f2c3ebc2e84ff9e0aa80f2", ids: ["projeto", "alto-padrao", "financiamento", "avaliacao"], legendas: ["Estrutura armada", "Borda infinita", "Deck e área de lazer", "Impermeabilização"] },
  "reforma-rj": { form: "ReformaRJ", script: "cf5a062c688e930b199bd77002fe6ded442c8416df6e50afaaa4e63ac4f9d16e", ids: ["revestimentos", "iluminacao-aquecimento", "automacao", "financiamento", "avaliacao"], legendas: 4 },
  "fibra-rj": { form: "FibraRJ", script: "d1ed5024145398cefa26675cb3775aeb09ffe13aa723ea21f799b7c21c8756af", ids: ["restauracao", "trincas-acabamento", "pu-gelcoat", "pagamento", "avaliacao"], legendas: 3 },
};
const page = (lp) => read(`src/pages/lp/${lp}.astro`);
const form = (lp) => read(`src/components/lp/${LPS[lp].form}StructuredIntakeForm.astro`);

for (const lp of Object.keys(LPS)) {
  test(`RS-02.10 ${lp}: cobertura aprovada no título, no H1 e na descrição`, () => {
    const src = page(lp);
    assert.doesNotMatch(src + form(lp), /todo o (estado|Rio)|da capital ao interior|Estado do Rio/i);
    assert.match(src, /title="[^"]*no Rio de Janeiro e Região Metropolitana/);
    assert.match(src, /description="[^"]*no Rio de Janeiro e Região Metropolitana; demais localidades sob avaliação/);
    assert.match(src, /<h1>[^\n]* no <em>Rio de Janeiro<\/em> e Região Metropolitana<\/h1>/);
    assert.ok(src.match(/description="([^"]+)"/)[1].length <= 165);
  });

  test(`RS-02.10 ${lp}: sem promessa ampla de garantia nem texto de visita não aprovado`, () => {
    const src = page(lp);
    assert.doesNotMatch(src, /garantia em estrutura|todas as garantias|garantia total/i);
    assert.doesNotMatch(src + form(lp), /visita[^.]*(gr[aá]tis|gratuit|sem custo|cobrad|valor)|valor da visita/i);
  });

  test(`RS-02.10 ${lp}: âncoras uma vez cada; hero leva ao formulário`, () => {
    const src = page(lp);
    for (const id of LPS[lp].ids) assert.equal(src.split(`id="${id}"`).length, 2, id);
    const hero = src.slice(src.indexOf(`class="${lp}-hero `), src.indexOf("</section>"));
    assert.deepEqual([...hero.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map((m) => [m[1], m[2]]), [["#avaliacao", "Solicitar avaliação"], ["#avaliacao", "WhatsApp"]]);
  });

  test(`RS-02.10 ${lp}: legendas de etapa ou ambiente, nunca de obra real`, () => {
    const found = [...page(lp).matchAll(/legenda: '([^']+)'/g)].map((m) => m[1]);
    const want = LPS[lp].legendas;
    if (Array.isArray(want)) assert.deepEqual(found, want);
    else { assert.equal(found.length, want); for (const text of found) assert.match(text, /^Etapa típica: /); }
  });

  test(`RS-02.10 ${lp}: formulário só muda de aparência (script de envio idêntico ao de f4ed65e)`, () => {
    const src = form(lp);
    const script = src.slice(src.indexOf("<script>"), src.indexOf("</script>") + 9);
    assert.equal(createHash("sha256").update(script).digest("hex"), LPS[lp].script);
    assert.deepEqual([...src.matchAll(/ name="([a-z]+)"/g)].map((m) => m[1]), ["nome", "telefone", "cidade", "necessidade", "prazo", "anexos", "consentimento"]);
    assert.doesNotMatch(src, /<style/);
  });
}

test("RS-02.10 fibra: três serviços, alvenaria sob avaliação e regra interna fora do texto público", () => {
  const src = page("fibra-rj");
  assert.match(src, /Restauração, reforma e instalação de piscinas de fibra\. A substituição por uma piscina de alvenaria depende de avaliação técnica\./);
  assert.doesNotMatch(src + form("fibra-rj"), /fibra por (outra|fibra)|troca de(?: uma)? piscina de fibra|não anunciamos/i);
  assert.match(form("fibra-rj"), /Diga se é restauração, reforma ou instalação/);
});

test("RS-02.10 construção: a imagem de impermeabilização continua a mesma", () => {
  assert.equal(createHash("sha256").update(readFileSync(new URL("../../src/assets/processo-impermeabilizacao.jpg", import.meta.url))).digest("hex"), "c3fe98eed77d68a5b445f6df977b6ef533d2149d3cf54bc83325a8527088c3ae");
  assert.match(page("piscinas-rj"), /processo-impermeabilizacao\.jpg/);
});

test("RS-02.10: o complemento não altera o tema aprovado nem age fora dele", () => {
  const css = read("src/styles/lp-escuro-rj.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/@import [^;]+;/, "");
  for (const [, selector] of css.matchAll(/(?:^|[{}])\s*([^{}@]+?)\s*\{/g)) assert.match(selector, /\.lp-escuro/, selector);
  assert.doesNotMatch(page("vazamento-rj"), /lp-escuro-rj/);
});
