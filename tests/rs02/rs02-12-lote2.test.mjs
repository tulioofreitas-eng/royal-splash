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

test("RS-02.13 (texto da r2, RS-02.14-M4): toda LP usa o briefing, e a Política as trata em conjunto", () => {
  const policy = read("src/pages/politica-de-privacidade.astro");
  const lps = readdirSync(new URL("../../src/pages/lp/", import.meta.url)).map((f) => f.replace(".astro", "")).sort();
  assert.deepEqual(Object.keys(BRIEFINGS).sort(), lps);
  assert.match(policy, /páginas de campanha \(endereços que começam com <code>\/lp\/<\/code>\)/);
  // O formulário anterior com telefone nunca chegou à produção: a Política não pode dizer que gravava.
  assert.doesNotMatch(policy, /Versão anterior, com botão de WhatsApp|Antes dos formulários atuais/);
});
