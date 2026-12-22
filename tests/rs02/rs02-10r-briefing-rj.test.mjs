// RS-02.10-R e RS-02.11 — as quatro LPs RJ usam o mesmo briefing por cliques, em uma peça só.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { BRIEFINGS } from "../../src/components/lp/briefing-servicos.ts";

const url = (f) => new URL(`../../${f}`, import.meta.url);
const read = (f) => readFileSync(url(f), "utf8");
const src = read("src/components/lp/BriefingGuiado.astro");

test("RS-02.11: peça única nas quatro LPs, sem cópia do formulário", () => {
  for (const [lp, name] of [["vazamento-rj", "VazamentoRJ"], ["piscinas-rj", "PiscinasRJ"], ["reforma-rj", "ReformaRJ"], ["fibra-rj", "FibraRJ"]]) {
    const page = read(`src/pages/lp/${lp}.astro`);
    assert.equal(page.split(`<BriefingGuiado slug="${lp}" />`).length, 2, lp);
    assert.doesNotMatch(page, /<form\b/, lp);
    assert.equal(existsSync(url(`src/components/lp/${name}StructuredIntakeForm.astro`)), false, name);
  }
  // Nada de uma LP escrito dentro da peça.
  assert.doesNotMatch(src, /vazamento|fibra|HV-RJ|POOL_|RENOVATION|-rj\b/i);
});

// Valores que as quatro cópias tinham em 63ce948. Mudar um deles muda o que chega ao Atlas ou à medição.
test("RS-02.11: identificadores, referência e opções de cada serviço iguais aos de antes", () => {
  const seen = Object.fromEntries(Object.entries(BRIEFINGS).filter(([slug]) => slug.endsWith("-rj")).map(([slug, b]) => [slug, [b.id, b.campo, b.rotulo, b.serviceIntent, b.experimentId, b.assunto, b.detalheMax, b.prazoNaMensagem]]));
  assert.deepEqual(seen, {
    "vazamento-rj": ["vazamento", "sinal", "Sinal observado", "POOL_LEAK_DETECTION", "HV-RJ-POOL-LEAK-DETECTION", "avaliação de vazamento em piscina", 300, true],
    "piscinas-rj": ["piscinas-rj", "tipo", "Tipo de projeto", "POOL_CONSTRUCTION", "HV-RJ-POOL-CONSTRUCTION", "avaliação para construção de piscina", 200, false],
    "reforma-rj": ["reforma", "tipo", "Reforma desejada", "MAJOR_RENOVATION", "HV-RJ-MAJOR-RENOVATION", "avaliação para reforma de piscina", 200, false],
    "fibra-rj": ["fibra", "tipo", "Tipo de serviço", "FIBERGLASS_POOL_RESTORATION", "HV-RJ-FIBERGLASS-RESTORATION", "avaliação de piscina de fibra", 200, true],
  });
  assert.match(src, /`RS-\$\{servico\.slug\}-\$\{crypto\.randomUUID\(\)\}`/);
  assert.match(src, /const pageRef = `\/lp\/\$\{servico\.slug\}`/);
  const labels = (slug) => BRIEFINGS[slug].opcoes.map((o) => o.label);
  assert.deepEqual(labels("vazamento-rj"), ["Nível baixando", "Suspeita na tubulação", "Umidade no entorno", "Já reparei e voltou", "Não sei dizer"]);
  assert.deepEqual(labels("piscinas-rj"), ["Piscina em casa pronta", "Piscina em casa em construção", "Piscina em cobertura ou laje", "Ainda estou pesquisando"]);
  assert.deepEqual(labels("reforma-rj"), ["Revestimento ou acabamento", "Iluminação ou aquecimento", "Automação", "Reforma completa", "Não sei dizer"]);
  assert.deepEqual(labels("fibra-rj"), ["Restauração", "Reforma", "Instalação", "Não sei dizer"]);
});

test("RS-02.10-R: três passos num só formulário, sem controle ativo antes do script", () => {
  assert.deepEqual([...src.matchAll(/data-step="(\d)"/g)].map((m) => m[1]), ["1", "2", "3"]);
  assert.equal((src.match(/<form\b/g) ?? []).length, 1);
  assert.match(src, /<form [^>]*method="post" action="\/api\/site-lead"/);
  assert.match(src, /<fieldset [^>]*data-form-gate disabled>/);
  assert.ok(src.indexOf("gate.disabled = false") > src.lastIndexOf('addEventListener("click"'));
  assert.equal((src.match(/fetch\("\/api\/site-lead"/g) ?? []).length, 1);
  assert.equal((src.match(/emitIntakeCreatedOnce\(submissionRef/g) ?? []).length, 1);
  assert.doesNotMatch(src, /dataLayer|track\(|lp_whatsapp|site_brief|<select/);
  assert.doesNotMatch(src.match(/<input id=\{`\$\{id\}-consentimento`\}[^>]*>/)[0], /\bchecked\b/);
  assert.match(src, /accept="\.pdf,\.jpg,\.jpeg,\.png,\.webp"/);
  // O tipo não vira campo novo no contrato com o Atlas.
  const payload = src.slice(src.indexOf("submissionRef: pendingSubmissionRef"), src.indexOf('fetch("/api/site-lead"'));
  assert.doesNotMatch(payload, /^\s*(tipo|sinal|service\w*|kind)\b/m);
});

// Voltar em todo passo que tem pergunta anterior, como na referência do Muse.
test("RS-02.11: Voltar nos passos 02 e 03", () => {
  const steps = src.split(/data-step="\d"/).slice(1);
  assert.deepEqual(steps.map((s) => (s.split("</fieldset>")[0].match(/data-step-back>Voltar</g) ?? []).length), [0, 1, 1]);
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
