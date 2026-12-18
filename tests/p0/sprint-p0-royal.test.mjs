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

test("8 general LP forms opt into lead capture with a required phone and updated consent", async () => {
  for (const comp of ["Corporativo", "Fibra", "Lazer", "Piscinas", "Reforma", "ReparoSubaquatico", "Sauna", "Vazamento"]) {
    const src = await readFile(`src/components/lp/${comp}WhatsAppForm.astro`, "utf8");
    assert.match(src, /data-lp-lead-capture/, comp);
    assert.match(src, /name="telefone"[^>]*required/, comp);
    assert.match(src, /<LpLeadCaptureRuntime \/>/, comp);
    assert.doesNotMatch(src, /não os armazena em servidor ou CRM|sem cadastro intermediário/, comp);
  }
});

test("RJ structured forms send the selected timeline to Atlas", async () => {
  for (const comp of ["Piscinas", "Fibra", "Vazamento", "Reforma"]) {
    const src = await readFile(`src/components/lp/${comp}RJStructuredIntakeForm.astro`, "utf8");
    assert.match(src, /timeline: fields\.prazo\.value/, comp);
  }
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

test("no proof labels over generated images; illustrative disclosure present", async () => {
  const files = ["src/pages/index.astro", "src/components/site/SegmentContextPage.astro", "src/pages/sobre.astro", "src/pages/lp/fibra.astro"];
  for (const f of files) {
    const src = await readFile(f, "utf8");
    assert.doesNotMatch(src, /Execução real|como prova|Fotografias de projetos realizados|Evidência visual|Antes e depois/, f);
  }
  assert.match(await readFile("src/components/GaleriaZoom.astro", "utf8"), /Imagens ilustrativas/);
  assert.match(await readFile("src/components/LPFooter.astro", "utf8"), /ilustrativas/);
});

test("retired AI-look images are no longer imported by public pages", async () => {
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
    for (const r of retired) assert.doesNotMatch(src, new RegExp(`import [^;]*assets/${r.replace(".", "\\.")}`), `${f} imports ${r}`);
  }
});
