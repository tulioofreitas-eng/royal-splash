// RS-02.10-R — Construção, Reforma e Fibra usam o briefing por cliques do piloto.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");
const form = (name) => read(`src/components/lp/${name}StructuredIntakeForm.astro`);
const scriptOf = (src) => src.slice(src.indexOf("\n<script>"), src.indexOf("\n</script>"));

const LPS = {
  VazamentoRJ: { field: "sinal", need: "Sinal observado", page: "/lp/vazamento-rj", ref: "RS-vazamento-rj-", data: "vazamento", count: "vazamento", intent: "POOL_LEAK_DETECTION", exp: "HV-RJ-POOL-LEAK-DETECTION", wa: "avaliação de vazamento em piscina" },
  PiscinasRJ: { field: "tipo", need: "Tipo de projeto", page: "/lp/piscinas-rj", ref: "RS-piscinas-rj-", data: "piscinas-rj", count: "piscinas-rj", intent: "POOL_CONSTRUCTION", exp: "HV-RJ-POOL-CONSTRUCTION", wa: "avaliação para construção de piscina" },
  ReformaRJ: { field: "tipo", need: "Reforma desejada", page: "/lp/reforma-rj", ref: "RS-reforma-rj-", data: "reforma", count: "reforma", intent: "MAJOR_RENOVATION", exp: "HV-RJ-MAJOR-RENOVATION", wa: "avaliação para reforma de piscina" },
  FibraRJ: { field: "tipo", need: "Tipo de serviço", page: "/lp/fibra-rj", ref: "RS-fibra-rj-", data: "fibra", count: "fibra", intent: "FIBERGLASS_POOL_RESTORATION", exp: "HV-RJ-FIBERGLASS-RESTORATION", wa: "avaliação de piscina de fibra" },
};

// Troca os valores próprios da LP por marcas; o que sobra tem de ser igual.
function neutral(name) {
  const v = LPS[name];
  let s = scriptOf(form(name));
  for (const [from, to] of [
    [`[data-${v.data}-intake-form]`, "[FORM]"], [`${v.count}-necessidade-count`, "COUNT"], [`${v.need}: `, "NEED: "], [`"${v.field}"`, '"CAMPO"'],
    [`"${v.page}"`, '"PAGE"'], [v.ref, "REF-"], [v.exp, "EXP"], [v.intent, "INTENT"], [v.wa, "WA"],
  ]) {
    assert.ok(s.includes(from), `${name}: ${from}`);
    s = s.replaceAll(from, to);
  }
  // Construção e Reforma nunca enviaram o prazo repetido em "message": continuam sem ele.
  return s
    .replace(/ {8}const prazo = fields\.prazo\.value;\n/, "")
    .replace(/ {8}const prazoParts = \[\];[\s\S]*?\n {8}\}\n(?=\s*const payload)/, "")
    .replace(/ {8}if \(prazoParts\.length > 0\) \{[\s\S]*?\n {8}\}\n/, "")
    .replace(/ {2}\/\/ Expose for testing\n[^\n]*\n/, "")
    .replace(/\n\s*\n/g, "\n");
}

test("RS-02.10-R: o script das quatro LPs RJ é o mesmo, fora os valores de cada serviço", () => {
  const pilot = neutral("VazamentoRJ");
  for (const name of ["PiscinasRJ", "ReformaRJ", "FibraRJ"]) assert.equal(neutral(name), pilot, name);
});

for (const name of ["PiscinasRJ", "ReformaRJ", "FibraRJ"]) {
  test(`RS-02.10-R ${name}: três passos num só formulário, sem controle ativo antes do script`, () => {
    const src = form(name);
    assert.deepEqual([...src.matchAll(/data-step="(\d)"/g)].map((m) => m[1]), ["1", "2", "3"]);
    assert.equal((src.match(/<form\b/g) ?? []).length, 1);
    assert.match(src, /<form [^>]*method="post" action="\/api\/site-lead"/);
    assert.match(src, /<fieldset [^>]*data-form-gate disabled>/);
    assert.ok(src.indexOf("gate.disabled = false") > src.lastIndexOf('addEventListener("click"'));
    assert.equal((src.match(/fetch\("\/api\/site-lead"/g) ?? []).length, 1);
    assert.equal((src.match(/emitIntakeCreatedOnce\(submissionRef/g) ?? []).length, 1);
    assert.doesNotMatch(src, /dataLayer|track\(|lp_whatsapp|site_brief|<select/);
    assert.doesNotMatch(src.match(/<input id="[^"]*consentimento"[^>]*>/)[0], /\bchecked\b/);
    assert.match(src, /accept="\.pdf,\.jpg,\.jpeg,\.png,\.webp"/);
    // O tipo não vira campo novo no contrato com o Atlas.
    const payload = src.slice(src.indexOf("submissionRef: pendingSubmissionRef"), src.indexOf('fetch("/api/site-lead"'));
    assert.doesNotMatch(payload, /^\s*(tipo|service\w*|kind)\b/m);
  });
}

test("RS-02.10-R: perguntas de cada serviço no passo 01", () => {
  const labels = (name) => [...form(name).split("const prazos")[0].matchAll(/label: "([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(labels("PiscinasRJ"), ["Piscina em casa pronta", "Piscina em casa em construção", "Piscina em cobertura ou laje", "Ainda estou pesquisando"]);
  assert.deepEqual(labels("ReformaRJ"), ["Revestimento ou acabamento", "Iluminação ou aquecimento", "Automação", "Reforma completa", "Não sei dizer"]);
  assert.deepEqual(labels("FibraRJ"), ["Restauração", "Reforma", "Instalação", "Não sei dizer"]);
});

test("RS-02.10-R: cobertura estadual nas quatro LPs RJ e no rodapé; visita conforme Marco", () => {
  const files = ["piscinas-rj", "reforma-rj", "fibra-rj", "vazamento-rj"].map((lp) => read(`src/pages/lp/${lp}.astro`));
  for (const src of [...files, read("src/components/lp/LPFooterEscuro.astro")]) {
    assert.match(src, /Atendemos todo o Estado do Rio de Janeiro\./);
    assert.doesNotMatch(src, /Região Metropolitana|demais localidades/i);
  }
  // Fora da cidade do Rio nunca se promete visita sem custo; dentro dela, nunca se sugere cobrança certa.
  for (const src of files) assert.doesNotMatch(src, /visita (é |será )?(gr[áa]tis|gratuita|sem custo)|valor da visita é informado/i);
});
