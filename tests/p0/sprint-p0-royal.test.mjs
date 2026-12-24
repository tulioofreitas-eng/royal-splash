import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import { canonicalizeCampaignParam, observeSubmissionTouch, normalizeGrowthAttribution } from "../../src/growth/attribution.ts";
import { buildLpLeadPayload, isValidLpPhone, normalizeLpTimeline, lpLeadIdentityKey } from "../../src/growth/lp-lead-capture.ts";
import { normalizeSiteLeadRequest } from "../../src/integrations/leads/normalize-site-lead-request.ts";

const ADS_CAMPAIGN = "RS | Search | Construção de Piscinas RJ | 2026-09";

test("P0-05 utm_campaign from the Ads tracking template is kept, canonicalized", () => {
  assert.equal(canonicalizeCampaignParam(ADS_CAMPAIGN), "RS_Search_Construcao_de_Piscinas_RJ_2026-09");
  assert.equal(canonicalizeCampaignParam("campaign.01"), "campaign.01");
  assert.equal(canonicalizeCampaignParam("   "), undefined);
  assert.equal(canonicalizeCampaignParam("|||"), undefined);
  assert.ok(canonicalizeCampaignParam("x".repeat(500)).length <= 200);
  const url = new URL(`https://www.royalsplash.com.br/lp/piscinas-rj?utm_source=adwords&utm_medium=paid_search&utm_campaign=${encodeURIComponent(ADS_CAMPAIGN)}`);
  const touch = observeSubmissionTouch(url);
  assert.equal(touch.campaignRef, "RS_Search_Construcao_de_Piscinas_RJ_2026-09");
  // and it survives the server-side contract
  assert.equal(normalizeGrowthAttribution({ submissionTouch: touch }).submissionTouch.campaignRef, touch.campaignRef);
});

test("P0-08 LP timelines map to Atlas values, including legacy sauna values", () => {
  assert.equal(normalizeLpTimeline("imediato"), "urgente");
  assert.equal(normalizeLpTimeline("planejamento"), "aberto");
  assert.equal(normalizeLpTimeline("proximos_meses"), "proximos_meses");
  assert.equal(normalizeLpTimeline(""), undefined);
  assert.equal(normalizeLpTimeline("qualquer"), undefined);
});

test("LP phone validation requires a Brazilian number with area code", () => {
  for (const ok of ["(21) 98259-0643", "21982590643", "+55 21 98259-0643", "2133334444"]) assert.ok(isValidLpPhone(ok), ok);
  for (const bad of ["", "98259-0643", "123", "abc"]) assert.ok(!isValidLpPhone(bad), bad);
});

test("8 general LPs: payload is accepted by the real /api/site-lead normalizer", () => {
  const pages = { "/lp/corporativo": "corporativo_institucional", "/lp/fibra": "residencial", "/lp/lazer": "residencial", "/lp/piscinas": "residencial",
    "/lp/reforma": "residencial", "/lp/reparo-subaquatico": "residencial", "/lp/sauna": "residencial", "/lp/vazamento": "residencial" };
  for (const [pageRef, projectContext] of Object.entries(pages)) {
    const payload = buildLpLeadPayload({ submissionRef: `RS-lp-${"a".repeat(32)}`, capturedAt: new Date().toISOString(), name: " Maria Teste ",
      phone: "(21) 98259-0643", pageRef, projectContext, timeline: "imediato", need: "Piscina 8x4" });
    const lead = normalizeSiteLeadRequest(payload);
    assert.equal(lead.acquisition.pageRef, pageRef);
    assert.equal(lead.contact.phone, "(21) 98259-0643");
    assert.equal(lead.interest.timeline, "urgente");
    assert.match(lead.interest.description, /Necessidade: Piscina 8x4/);
  }
  assert.equal(normalizeSiteLeadRequest(buildLpLeadPayload({ submissionRef: `RS-lp-${"b".repeat(32)}`, capturedAt: new Date().toISOString(),
    name: "Ana", phone: "21982590643", pageRef: "/lp/piscinas", projectContext: "residencial" })).interest.serviceRef, "construcao");
});

test("same person re-submitting reuses the identity key (idempotent replay in Atlas)", () => {
  assert.equal(lpLeadIdentityKey(" Ana ", "(21) 98259-0643"), lpLeadIdentityKey("ana", "21982590643"));
});

test("8 general LP forms opt into lead capture; phone is optional (P0.1) and consent is short", async () => {
  for (const comp of ["Corporativo", "Fibra", "Lazer", "Piscinas", "Reforma", "ReparoSubaquatico", "Sauna", "Vazamento"]) {
    const src = await readFile(`src/components/lp/${comp}WhatsAppForm.astro`, "utf8");
    assert.match(src, /data-lp-lead-capture/, comp);
    assert.doesNotMatch(src, /name="telefone"[^>]*\brequired\b/, comp);
    assert.match(src, /Telefone com DDD <small>Opcional<\/small>/, comp);
    assert.match(src, /<LpLeadCaptureRuntime \/>/, comp);
    assert.doesNotMatch(src, /não os armazena em servidor ou CRM|sem cadastro intermediário/, comp);
  }
});

test("RJ structured forms send the selected timeline to Atlas", async () => {
  const src = await readFile("src/components/lp/BriefingGuiado.astro", "utf8");
  assert.match(src, /timeline: fields\.prazo\.value/);
});

test("consent banner renders the space before the policy link and never uses alert()", async () => {
  const banner = await readFile("src/components/runtime/MeasurementConsentBanner.astro", "utf8");
  assert.match(banner, /Saiba mais na\{" "\}<a/);
  const fab = await readFile("src/components/BotaoWhatsapp.astro", "utf8");
  assert.doesNotMatch(fab, /alert\(/);
  assert.doesNotMatch(fab, /#22c55e|#0B1D2E|#38BDF8/);
  assert.match(fab, /--royal-consent-offset/);
});

test("piscinas-rj target icon exists", async () => {
  const icon = await readFile("src/components/Icon.astro", "utf8");
  assert.match(icon, /name === 'target'/);
});

test("no proof labels over generated images; no image-label disclosure (RS-01.2)", async () => {
  const files = ["src/pages/index.astro", "src/components/site/SegmentContextPage.astro", "src/pages/sobre.astro", "src/pages/lp/fibra.astro"];
  for (const f of files) {
    const src = await readFile(f, "utf8");
    assert.doesNotMatch(src, /Execução real|como prova|Fotografias de projetos realizados|Evidência visual|Antes e depois/, f);
  }
  assert.doesNotMatch(await readFile("src/components/GaleriaZoom.astro", "utf8"), /nota = '[^']+'/);
  assert.doesNotMatch(await readFile("src/components/LPFooter.astro", "utf8"), /ilustrativ/);
});

test("retired AI-look images are no longer imported by public pages", async () => {
  // RS-02.14-C4: sobre-equipe.jpg was restored on /sobre by the owner; it stays out of every other page.
  const retired = ["sobre-equipe.jpg", "corp-revestimento.jpg", "obra-1.jpg", "obra-2.jpg", "obra-4.jpg", "residential-process-understanding.png"];
  async function walk(dir) {
    const out = [];
    for (const e of await readdir(dir, { withFileTypes: true })) {
      const p = `${dir}/${e.name}`;
      if (e.isDirectory()) out.push(...await walk(p)); else if (p.endsWith(".astro")) out.push(p);
    }
    return out;
  }
  for (const f of [...await walk("src/pages"), ...await walk("src/components")]) {
    const src = await readFile(f, "utf8");
    for (const r of retired.filter((r) => !(r === "sobre-equipe.jpg" && f === "src/pages/sobre.astro"))) assert.doesNotMatch(src, new RegExp(`import [^;]*assets/${r.replace(".", "\\.")}`), `${f} imports ${r}`);
  }
});

// ---------------------------------------------------------------------------
// P0.1 — phone mandatory only in the structured diagnostic intake, payment
// conditions only in the proposal, finishing defined in contract, short consent.
// ---------------------------------------------------------------------------

test("P0.1: phone is mandatory only in the 4 structured RJ diagnostic forms", async () => {
  const src = await readFile("src/components/lp/BriefingGuiado.astro", "utf8");
  assert.match(src, /name="telefone"[^>]*\brequired\b/);
  const runtime = await readFile("src/components/lp/LpLeadCaptureRuntime.astro", "utf8");
  assert.match(runtime, /skipped-no-phone/);
  // a filled-but-malformed phone still blocks; blank never does
  assert.match(runtime, /hasPhone && !isValidLpPhone/);
});

// RS-02.14-M6: as quatro LPs RJ voltam a citar 60x/12x, sempre com a condição (regra em tests/rs02/rs02-14-m6.test.mjs).
test("P0.1: no instalment/financing promise in the general LPs (only conditions in the proposal)", async () => {
  for (const page of ["fibra", "piscinas", "reforma", "vazamento"]) {
    const src = await readFile(`src/pages/lp/${page}.astro`, "utf8");
    assert.doesNotMatch(src, /até\s+(12|60)\s*x|em\s+(12|60)x|60\s+meses|Financiamento em até|Pagamento no cartão/i, page);
  }
  for (const page of ["piscinas-rj", "reforma-rj", "fibra-rj", "vazamento-rj"]) {
    const src = await readFile(`src/pages/lp/${page}.astro`, "utf8");
    assert.match(src, /Condições de pagamento/, page);
    assert.match(src, /proposta/, page);
  }
});

test("P0.1: finishing is defined in contract, not promised as premium/imported", async () => {
  const rj = await readFile("src/pages/lp/piscinas-rj.astro", "utf8");
  assert.match(rj, /definidos? em contrato/);
  assert.doesNotMatch(rj, /revestimentos importados|Acabamentos premium|máxima qualidade/);
  const fibra = await readFile("src/pages/lp/fibra-rj.astro", "utf8");
  assert.match(fibra, /quando aplicável/);
  assert.match(fibra, /avaliação técnica/);
});

test("P0.1: consent label is a single short sentence on every general LP form", async () => {
  for (const comp of ["Corporativo", "Fibra", "Lazer", "Piscinas", "Reforma", "ReparoSubaquatico", "Sauna", "Vazamento"]) {
    const src = await readFile(`src/components/lp/${comp}WhatsAppForm.astro`, "utf8");
    const m = src.match(/<label for="[^"]*(?:consent|consentimento)[^"]*">([\s\S]*?)<\/label>/);
    assert.ok(m, `${comp} consent label`);
    const plain = m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    assert.ok(plain.length < 170, `${comp} consent too long (${plain.length})`);
    assert.match(plain, /Pol[ií]tica de Privacidade/, comp);
  }
});

test("P0.1: LP footer publishes no invented legal data and no image-label note (RS-01.2)", async () => {
  const footer = await readFile("src/components/LPFooter.astro", "utf8");
  assert.doesNotMatch(footer, /\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/);
  assert.doesNotMatch(footer, /ilustrativ|não retratam/);
});

test("P0.1: new illustrative images are registered with generated provenance", async () => {
  const reg = await readFile("docs/image-provenance-p0.md", "utf8");
  // RS-01.2: neutral file names; provenance stays in the internal register.
  for (const f of ["src/assets/corp-piscina-condominio.jpg", "src/assets/sobre-borda-piscina.jpg"]) {
    assert.ok(reg.includes(f), `${f} missing from provenance register`);
  }
  const json = JSON.parse(await readFile("docs/image-provenance-p0.json", "utf8"));
  for (const f of ["corp-piscina-condominio", "sobre-borda-piscina"]) {
    const entry = json.find((e) => e.file === `src/assets/${f}.jpg`);
    assert.ok(entry && entry.previousFile === `src/assets/${f}-ilustrativa.jpg`, `${f} registry rename`);
    assert.equal(entry.authorizedProof, false);
  }
  const sobre = await readFile("src/pages/sobre.astro", "utf8");
  assert.doesNotMatch(sobre, /Ilustraç|ilustrativ/);
  // RS-02.14-C4: the restored meeting scene is generated; its alt never presents it as the real team or office.
  const alt = sobre.match(/<Image src=\{media\}[^>]* alt="([^"]+)"/)[1];
  assert.doesNotMatch(alt, /equipe|Royal|noss[ao]|escritório/i);
});

test("P0.1: lead ingestion tolerates a visitor clock a few minutes ahead, but not hours", () => {
  const base = (capturedAt) => ({
    submissionRef: `RS-lp-${"c".repeat(32)}`,
    consentCapturedAt: new Date().toISOString(),
    projectContext: "residencial", name: "Ana", phone: "(21) 98765-4321", consent: true, source: "site",
    pageRef: "/lp/sauna",
    attribution: { firstTouch: { capturedAt, landingPageRef: "/lp/sauna" } },
  });
  assert.ok(normalizeSiteLeadRequest(base(new Date(Date.now() + 60_000).toISOString())));
  assert.throws(() => normalizeSiteLeadRequest(base(new Date(Date.now() + 3_600_000).toISOString())));
});
