// RS-02.13 — lote 3: o que a LP já dizia continua nela; o que entrou respeita as regras permanentes.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { BRIEFINGS } from "../../src/components/lp/briefing-servicos.ts";
import { normalizeSiteLeadRequest } from "../../src/integrations/leads/normalize-site-lead-request.ts";
import { mapSiteLeadToAtlasPayload } from "../../src/integrations/leads/atlas-site-origin-payload.ts";

const OFFICIAL = "Atendemos todo o Estado do Rio de Janeiro.";
// RS-02.13-F: a única frase com a palavra "garantias", aprovada por Marco (G4).
const G4 = "Não anunciamos prazos, garantias absolutas ou parcelamentos que não estejam validados para o seu caso concreto.";

export function lote3(slug, { titulo, descricao, ancoras, codigo, necessidade, textos, fotos }) {
  const page = readFileSync(new URL(`../../src/pages/lp/${slug}.astro`, import.meta.url), "utf8");
  const body = page.slice(page.indexOf("<GTMHead"));
  const text = body.replace(/<TituloDourado texto="([^"]+)"[^>]*>/g, " $1 ").replace(/<\/?(?:em|strong)>/g, "").replace(/\s+/g, " ");

  test(`RS-02.13 ${slug}: título, descrição, noindex e âncoras uma vez cada`, () => {
    assert.ok(page.includes(`<LandingLayout title="${titulo}" description="${descricao}" robots="noindex, nofollow"`));
    for (const id of ["orcamento", ...ancoras]) assert.equal(page.split(`id="${id}"`).length, 2, id);
  });

  test(`RS-02.13 ${slug}: textos e fotos que a LP já tinha continuam`, () => {
    for (const phrase of textos) assert.ok(text.includes(phrase), phrase);
    for (const alt of fotos) assert.ok(page.includes(`alt="${alt}"`) || page.includes(`alt: '${alt}'`), alt);
  });

  test(`RS-02.13 ${slug}: região só na frase oficial e regras permanentes`, () => {
    assert.ok(body.split(OFFICIAL).length >= 3);
    assert.doesNotMatch(body.split(OFFICIAL).join(""), /Rio de Janeiro|Região Metropolitana|demais localidades|\bRJ\b/);
    assert.doesNotMatch(body.split(G4).join(""), /\bPVC\b|garantia|\b(?:12|60)\s*x\b|mesma equipe|Você pesquisou|fibra por (?:outra|fibra)|visita[^.]*(?:gr[aá]tis|gratuita|sem custo)/i);
    assert.doesNotMatch(body, /<form\b|WhatsAppForm|pelo WhatsApp/);
    assert.equal(body.split(`<BriefingGuiado slug="${slug}" />`).length, 2);
  });

  test(`RS-02.13 ${slug}: o Atlas recebe o código ${codigo} e a necessidade escolhida`, () => {
    const b = BRIEFINGS[slug];
    // Onde a LP pergunta o local, os dois contextos do contrato são possíveis; nas outras, residencial.
    const contextos = b.local ? b.local.opcoes.map((o) => o.value) : ["residencial"];
    assert.deepEqual(contextos, slug === "reparo-subaquatico" ? ["residencial", "corporativo_institucional"] : ["residencial"]);
    for (const contexto of contextos) for (const { label } of b.opcoes) {
      const payload = mapSiteLeadToAtlasPayload(normalizeSiteLeadRequest({
        submissionRef: `RS-${slug}-0123456789abcdef`, consentCapturedAt: new Date().toISOString(), projectContext: contexto,
        projectNeed: `${b.rotulo}: ${label}`, city: "Petrópolis", name: "Teste Local", phone: "(21) 98765-4321", consent: true, source: "site", pageRef: `/lp/${slug}`, timeline: "aberto",
      }));
      assert.deepEqual(payload.request.serviceRefs, [codigo]);
      assert.equal(payload.request.description, `Contexto: ${contexto === "residencial" ? "Residencial" : "Corporativo / Institucional"}. Necessidade: ${necessidade}: ${label}`);
      assert.equal(payload.submission.pageRef, `/lp/${slug}`);
    }
  });
}
