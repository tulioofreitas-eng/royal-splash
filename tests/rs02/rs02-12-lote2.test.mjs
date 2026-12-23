// RS-02.12 — lote 2: código do serviço no Atlas, Sauna identificada, cobertura e textos ainda não aprovados.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { BRIEFINGS } from "../../src/components/lp/briefing-servicos.ts";
import { normalizeSiteLeadRequest } from "../../src/integrations/leads/normalize-site-lead-request.ts";
import { mapSiteLeadToAtlasPayload } from "../../src/integrations/leads/atlas-site-origin-payload.ts";

const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");
// Códigos que Marco confirmou ativos em produção em 2026-12-22 (Construção já era usado).
const LPS = Object.entries({
  piscinas: ["construcao", "Residencial", "Tipo de projeto: Piscina em casa pronta"],
  corporativo: ["piscinas_comerciais", "Corporativo / Institucional", "Necessidade da empresa: Piscina ou complexo aquático"],
  lazer: ["lazer_completo", "Residencial", "Área de lazer: Projeto completo"],
  sauna: ["lazer_completo", "Residencial", "Sauna ou spa: Sauna seca"],
}).filter(([slug]) => slug in BRIEFINGS);

for (const [slug, [code, context, need]] of LPS) {
  const b = BRIEFINGS[slug];
  test(`RS-02.12 ${slug}: o que chega ao Atlas leva o código, o contexto e a necessidade certos`, () => {
    const payload = mapSiteLeadToAtlasPayload(normalizeSiteLeadRequest({
      submissionRef: `RS-${slug}-0123456789abcdef`, consentCapturedAt: new Date().toISOString(), projectContext: b.contexto ?? "residencial",
      projectNeed: `${b.rotulo}: ${b.opcoes[0].label}`, city: "Petrópolis", name: "Teste Local", phone: "(21) 98765-4321", consent: true, source: "site", pageRef: `/lp/${slug}`, timeline: "aberto",
    }));
    assert.deepEqual(payload.request.serviceRefs, [code]);
    assert.equal(payload.request.description, `Contexto: ${context}. Necessidade: ${need}`);
    assert.equal(payload.submission.pageRef, `/lp/${slug}`);
  });

  test(`RS-02.12 ${slug}: peça única, frase oficial e nenhum texto não aprovado da referência`, () => {
    const page = read(`src/pages/lp/${slug}.astro`);
    assert.equal(page.split(`<BriefingGuiado slug="${slug}" />`).length, 2);
    assert.equal(page.split('id="orcamento"').length, 2);
    assert.doesNotMatch(page, /<form\b|WhatsAppForm|pelo WhatsApp/);
    assert.match(page, /Atendemos todo o Estado do Rio de Janeiro\./);
    assert.doesNotMatch(page, /Você pesquisou|Região Metropolitana|sob avaliação|investimento fechado|mestre de obras|sem retrabalho|sem quebra posterior|Segurança pensada|\b(?:capa|cerca)s?\b|norma e operação sob controle|pensada para a sua rotina|como um único projeto\b(?! integrado)|vira depósito|vira enfeite/i);
  });
}

test("RS-02.12 sauna: toda resposta diz Sauna no texto da necessidade, para não se misturar com lazer", { skip: !("sauna" in BRIEFINGS) }, () => {
  const { rotulo } = BRIEFINGS.sauna;
  assert.match(rotulo, /^Sauna\b/);
  for (const [slug, b] of Object.entries(BRIEFINGS)) if (slug !== "sauna") assert.doesNotMatch(b.rotulo, /sauna/i, slug);
});

test("RS-02.12: o topo das LPs gerais não altera o tema aprovado nem age fora dele", () => {
  const css = read("src/styles/lp-escuro-geral.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/@import [^;]+;/, "").replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
  for (const [, selector] of css.matchAll(/(?:^|[{}])\s*([^{}@]+?)\s*\{/g)) assert.match(selector, /\.lp-escuro/, selector);
  for (const lp of ["vazamento-rj", "piscinas-rj", "reforma-rj", "fibra-rj"]) assert.doesNotMatch(read(`src/pages/lp/${lp}.astro`), /lp-escuro-geral/);
});

test("RS-02.13: a Política lista como estruturadas exatamente as LPs que usam o briefing, e descreve o que o formulário anterior coletava", () => {
  const policy = read("src/pages/politica-de-privacidade.astro");
  const paragraph = (title) => policy.match(new RegExp(`<strong>${title}:</strong>[^\\n]*`))[0];
  const listed = (title) => [...paragraph(title).matchAll(/<code>\/lp\/([^<]+)<\/code>/g)].map((m) => m[1]).sort();
  const lps = readdirSync(new URL("../../src/pages/lp/", import.meta.url)).map((f) => f.replace(".astro", "")).sort();
  assert.deepEqual(listed("Páginas com fluxo estruturado"), Object.keys(BRIEFINGS).sort());
  assert.deepEqual(Object.keys(BRIEFINGS).sort(), lps);
  // RS-02.13-F: o local da piscina é citado se, e só se, alguma LP perguntar.
  assert.equal(/residência particular ou em clube, hotel, condomínio ou empresa\./.test(paragraph("Páginas com fluxo estruturado")), Object.values(BRIEFINGS).some((b) => "local" in b));
  const before = "Versão anterior, com botão de WhatsApp";
  const legacy = { fibra: "Fibra", reforma: "Reforma", "reparo-subaquatico": "ReparoSubaquatico", vazamento: "Vazamento" };
  assert.deepEqual(listed(before), Object.keys(legacy));
  // Cada dado citado existe no formulário anterior, e nenhum campo dele fica sem citar.
  for (const name of Object.values(legacy)) {
    const fields = [...new Set([...read(`src/components/lp/${name}WhatsAppForm.astro`).matchAll(/<(?:input|textarea|select)[^>]*\bname="([^"]+)"/g)].map((m) => m[1]))].sort();
    assert.deepEqual(fields, ["consentimento", name === "Vazamento" ? "sintomas" : "necessidade", "nome", "prazo", "telefone"].sort(), name);
  }
  assert.match(paragraph(before), /pedia nome e, de forma opcional, telefone com DDD, detalhes da necessidade ou dos sintomas e prazo\./);
  assert.match(paragraph(before), /Nome, detalhes e prazo seguiam na mensagem preparada para o WhatsApp\./);
  assert.match(paragraph(before), /Se você informou o telefone, nome, telefone, detalhes e prazo também foram registrados/);
});
