/**
 * RS-01 Royal — corrections on top of P0.1 (preview only).
 *
 * Covers: consent-gated UTM/GCLID capture and transport up to the Atlas
 * adapter boundary (Gate 2, synthetic only), lead/conversion dedup, the
 * Google Ads sitelink anchors of the 12 LPs, unproven-proof copy, Gel Coat/PU
 * as technically evaluated alternatives and the absence of fixed payment
 * terms.
 *
 * No network: the Atlas adapter receives a synthetic config and a fake fetch
 * that records the request. No real lead, credential or production endpoint.
 */
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import {
  GROWTH_FIRST_TOUCH_STORAGE_KEY,
  collectConsentedAttribution,
  createBrowserGrowthAttributionRuntime,
  observeClickId,
  observeFirstTouch,
  observeSubmissionTouch,
  normalizeGrowthAttribution,
  toAtlasSiteOriginAttribution,
} from "../../src/growth/attribution.ts";
import {
  applyMarketingConsentToLead,
  normalizeSiteLeadRequest,
} from "../../src/integrations/leads/normalize-site-lead-request.ts";
import { AtlasSiteOriginAdapter } from "../../src/integrations/leads/atlas-site-origin.ts";
import { mapSiteLeadToAtlasPayload } from "../../src/integrations/leads/atlas-site-origin-payload.ts";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

// Synthetic, clearly fake identifiers. Not real Google click IDs.
const SYNTHETIC_GCLID = "RS01-synthetic-gclid_0000000000";
const SYNTHETIC_GBRAID = "RS01syntheticGbraid0000";
const PAID_URL =
  `https://www.royalsplash.com.br/lp/piscinas-rj?utm_source=google&utm_medium=cpc` +
  `&utm_campaign=RS%20%7C%20Search%20%7C%20Constru%C3%A7%C3%A3o%20de%20Piscinas%20RJ%20%7C%202026-09` +
  `&gclid=${SYNTHETIC_GCLID}`;

class MemoryStorage {
  values = new Map();
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
  setItem(key, value) { this.values.set(key, String(value)); }
  removeItem(key) { this.values.delete(key); }
}

function fakeWindow(href, marketing) {
  const storage = new MemoryStorage();
  return {
    location: { href },
    localStorage: storage,
    ...(marketing === undefined
      ? {}
      : { __royalMeasurementConsent: { get: () => ({ analytics: true, marketing }) } }),
  };
}

// ---------------------------------------------------------------- capture

test("click id: gclid is captured from the URL with UTM, cpc maps to paid_search", () => {
  const touch = observeSubmissionTouch(new URL(PAID_URL));
  assert.deepEqual(touch, {
    campaignRef: "RS_Search_Construcao_de_Piscinas_RJ_2026-09",
    medium: "paid_search",
    source: "google",
    pageRef: "/lp/piscinas-rj",
    click: { kind: "gclid", id: SYNTHETIC_GCLID },
  });
  assert.equal(observeSubmissionTouch(new URL("https://x.com.br/?utm_medium=PPC")).medium, "paid_search");
});

test("click id: priority gclid > gbraid > wbraid; malformed, short or repeated values are dropped", () => {
  assert.deepEqual(
    observeClickId(new URL(`https://x.com.br/?gbraid=${SYNTHETIC_GBRAID}&wbraid=${SYNTHETIC_GBRAID}`)),
    { kind: "gbraid", id: SYNTHETIC_GBRAID },
  );
  assert.equal(observeClickId(new URL("https://x.com.br/?gclid=abc")), undefined);
  assert.equal(observeClickId(new URL("https://x.com.br/?gclid=%3Cscript%3Ealert(1)%3C%2Fscript%3E")), undefined);
  assert.equal(observeClickId(new URL(`https://x.com.br/?gclid=${"a".repeat(257)}`)), undefined);
  assert.equal(
    observeClickId(new URL(`https://x.com.br/?gclid=${SYNTHETIC_GCLID}&gclid=${SYNTHETIC_GCLID}x`)),
    undefined,
  );
  // A malformed gclid does not hide a valid gbraid.
  assert.deepEqual(
    observeClickId(new URL(`https://x.com.br/?gclid=bad!&gbraid=${SYNTHETIC_GBRAID}`)),
    { kind: "gbraid", id: SYNTHETIC_GBRAID },
  );
  assert.equal(observeFirstTouch({ url: new URL(PAID_URL) }).click.kind, "gclid");
});

test("click id: the server-side normalizer accepts only {kind,id} with the safe pattern", () => {
  const now = new Date("2026-12-20T12:00:00.000Z");
  const ok = normalizeGrowthAttribution(
    { submissionTouch: { click: { kind: "wbraid", id: SYNTHETIC_GBRAID } } },
    now,
  );
  assert.deepEqual(ok, { submissionTouch: { click: { kind: "wbraid", id: SYNTHETIC_GBRAID } } });
  for (const click of [
    { kind: "fbclid", id: SYNTHETIC_GBRAID },
    { kind: "gclid", id: "short" },
    { kind: "gclid", id: "has space 0000000" },
    { kind: "gclid", id: SYNTHETIC_GCLID, extra: 1 },
  ]) {
    assert.throws(() => normalizeGrowthAttribution({ submissionTouch: { click } }, now));
  }
});

// ---------------------------------------------------------------- consent

test("consent: without Marketing consent the runtime never writes and clears stored attribution", () => {
  const storage = new MemoryStorage();
  storage.setItem(GROWTH_FIRST_TOUCH_STORAGE_KEY, "stale");
  const runtime = createBrowserGrowthAttributionRuntime(storage, () => false);
  runtime.observe({ url: new URL(PAID_URL) });
  assert.equal(runtime.persistAfterConsent(), undefined);
  assert.equal(runtime.readPersisted(), undefined);
  assert.equal(storage.values.has(GROWTH_FIRST_TOUCH_STORAGE_KEY), false);

  const throwing = createBrowserGrowthAttributionRuntime(storage, () => { throw new Error("x"); });
  throwing.observe({ url: new URL(PAID_URL) });
  assert.equal(throwing.persistAfterConsent(), undefined, "a throwing consent check fails closed");
});

test("consent: granting persists the first touch with its click id; revoking clears it", () => {
  const storage = new MemoryStorage();
  let marketing = true;
  const runtime = createBrowserGrowthAttributionRuntime(storage, () => marketing);
  runtime.observe({ url: new URL(PAID_URL) });
  const persisted = runtime.persistAfterConsent();
  assert.equal(persisted.click.id, SYNTHETIC_GCLID);
  assert.equal(storage.values.has(GROWTH_FIRST_TOUCH_STORAGE_KEY), true);
  runtime.revokeMarketingConsent();
  assert.equal(storage.values.has(GROWTH_FIRST_TOUCH_STORAGE_KEY), false);
  assert.equal(runtime.getObservedFirstTouch(), undefined);
  marketing = false;
  assert.equal(runtime.readPersisted(), undefined);
});

test("consent: collectConsentedAttribution returns nothing without the production consent runtime, denied or granted-false", () => {
  for (const marketing of [undefined, false]) {
    const w = fakeWindow(PAID_URL, marketing);
    w.localStorage.setItem(GROWTH_FIRST_TOUCH_STORAGE_KEY, "{}");
    assert.equal(collectConsentedAttribution(w), undefined);
    assert.equal(w.localStorage.values.has(GROWTH_FIRST_TOUCH_STORAGE_KEY), false);
  }
});

test("consent: collectConsentedAttribution with Marketing consent carries UTM and click id", () => {
  const w = fakeWindow(PAID_URL, true);
  const now = new Date("2026-12-20T12:00:00.000Z");
  const runtimeRef = createBrowserGrowthAttributionRuntime(w.localStorage, () => true);
  w.__royalGrowthAttribution = runtimeRef;
  runtimeRef.observe({ url: new URL(PAID_URL), now });
  const attribution = collectConsentedAttribution(w, now);
  assert.equal(attribution.firstTouch.click.id, SYNTHETIC_GCLID);
  assert.equal(attribution.submissionTouch.click.id, SYNTHETIC_GCLID);
  assert.equal(attribution.submissionTouch.medium, "paid_search");
});

test("consent: the server strips attribution unless X-Royal-Marketing-Consent is granted", () => {
  const body = syntheticRequestBody();
  const lead = normalizeSiteLeadRequest(body);
  assert.ok(lead.attribution, "normalizer keeps attribution; the consent gate decides");
  const withheld = applyMarketingConsentToLead(lead, false);
  assert.equal("attribution" in withheld, false);
  assert.equal(withheld.submissionRef, lead.submissionRef, "the lead itself is never dropped");
  assert.deepEqual(applyMarketingConsentToLead(lead, true), lead);
});

test("consent: every /api/site-lead caller uses the consent-gated helper and sends the consent header", () => {
  const callers = [
    "src/components/lp/LpLeadCaptureRuntime.astro",
    "src/components/BotaoWhatsapp.astro",
    "src/components/lp/BriefingGuiado.astro",
    "src/components/site/ProjectStartForm.astro",
  ];
  for (const file of callers) {
    const source = read(file);
    assert.match(source, /collectConsentedAttribution\(window/, `${file} must use the consent gate`);
    assert.match(source, /getMeasurementRequestHeaders\(window\)/, `${file} must send the consent header`);
    assert.doesNotMatch(source, /observeSubmissionTouch|readPersisted\?\.\(\)/, `${file} bypasses consent`);
  }
  const route = read("src/pages/api/site-lead.ts");
  assert.match(route, /applyMarketingConsentToLead\(/);
});

// ---------------------------------------------------- Gate 2: Atlas boundary

function syntheticRequestBody() {
  const now = new Date();
  return {
    submissionRef: "RS-lp-00000000-0000-4000-8000-000000000001",
    consentCapturedAt: now.toISOString(),
    projectContext: "residencial",
    name: "Pessoa Sintética RS01",
    phone: "(21) 90000-0000",
    consent: true,
    source: "site",
    pageRef: "/lp/piscinas-rj",
    attribution: {
      firstTouch: { ...observeFirstTouch({ url: new URL(PAID_URL), now }) },
      submissionTouch: observeSubmissionTouch(new URL(PAID_URL)),
    },
  };
}

function redact(lead) {
  return JSON.parse(JSON.stringify(lead, (key, value) => {
    if (["name", "phone", "email"].includes(key)) return "[sintético-redigido]";
    if (key === "authorization") return "[redigido]";
    return value;
  }));
}

test("Gate 2: consented attribution reaches the Atlas adapter; the Atlas wire payload omits click ids", async () => {
  const lead = applyMarketingConsentToLead(normalizeSiteLeadRequest(syntheticRequestBody()), true);
  const calls = [];
  const adapter = new AtlasSiteOriginAdapter(
    {
      endpoint: "https://atlas.invalid/api/intake/site-origin",
      token: "synthetic-not-a-token",
      timeoutMs: 1_000,
      maxRetryDelayMs: 0,
    },
    {
      fetch: async (url, init) => {
        calls.push({ url, init });
        return new Response(JSON.stringify({ caseId: "synthetic-case", replay: false }), { status: 201 });
      },
      sleep: async () => {},
      log: () => {},
      createTimeoutSignal: () => new AbortController().signal,
    },
  );

  // Interface boundary: what the adapter receives.
  assert.equal(lead.attribution.submissionTouch.click.kind, "gclid");
  assert.equal(lead.attribution.firstTouch.click.id, SYNTHETIC_GCLID);

  const receipt = await adapter.submit(lead);
  assert.deepEqual(receipt, { caseId: "synthetic-case", replay: false });
  assert.equal(calls.length, 1);
  assert.equal(new URL(calls[0].url).hostname, "atlas.invalid", "never a real host");
  const wire = JSON.parse(calls[0].init.body);
  assert.equal(wire.attribution.submissionTouch.campaignRef, "RS_Search_Construcao_de_Piscinas_RJ_2026-09");
  assert.equal(wire.attribution.submissionTouch.medium, "paid_search");
  assert.equal(wire.attribution.firstTouch.source, "google");
  assert.equal(calls[0].init.body.includes(SYNTHETIC_GCLID), false, "click id must not reach the current Atlas schema");
  assert.equal(JSON.stringify(wire).includes("click"), false);

  if (process.env.RS01_EVIDENCE_DIR) {
    mkdirSync(process.env.RS01_EVIDENCE_DIR, { recursive: true });
    writeFileSync(
      join(process.env.RS01_EVIDENCE_DIR, "gate2-atlas-boundary-synthetic.json"),
      JSON.stringify({
        note: "Dados 100% sintéticos. Sem rede: fetch falso, host atlas.invalid, token sintético. Não comprova persistência no Atlas de produção.",
        adapterInput: redact(lead),
        atlasWirePayload: redact(wire),
        clickIdInAdapterInput: true,
        clickIdInAtlasWirePayload: calls[0].init.body.includes(SYNTHETIC_GCLID),
      }, null, 2),
    );
  }
});

test("Gate 2: without consent nothing attributable reaches the Atlas payload", () => {
  const lead = applyMarketingConsentToLead(normalizeSiteLeadRequest(syntheticRequestBody()), false);
  const payload = mapSiteLeadToAtlasPayload(lead, new Date());
  assert.equal("attribution" in payload, false);
});

test("Atlas projection drops an attribution made only of a click id", () => {
  assert.equal(
    toAtlasSiteOriginAttribution({ submissionTouch: { click: { kind: "gclid", id: SYNTHETIC_GCLID } } }),
    undefined,
  );
});

// ------------------------------------------------------------ dedup

test("dedup: the RJ WhatsApp modal reuses its submissionRef per person and intent", () => {
  const source = read("src/components/BotaoWhatsapp.astro");
  assert.match(source, /const whatsappIntakeRefs = new Map<string, string>\(\);/);
  assert.match(source, /let submissionRef = whatsappIntakeRefs\.get\(identity\);/);
  assert.doesNotMatch(source, /const submissionRef = `RS-whatsapp-\$\{crypto\.randomUUID\(\)\}`;/);
  // intake_created is emitted only for non-replay receipts and once per ref.
  assert.match(source, /if \(receipt\?\.replay === true\) return;/);
  assert.match(read("src/growth/emitIntakeCreatedOnce.ts"), /intake_created_emitted_/);
});

// ------------------------------------------------------- 12 LPs and anchors

const LPS = [
  "corporativo", "fibra", "fibra-rj", "lazer", "piscinas", "piscinas-rj",
  "reforma", "reforma-rj", "reparo-subaquatico", "sauna", "troca-subaquatica", "vazamento", "vazamento-rj",
];

// Anchors used by the Google Ads sitelinks (read-only snapshot
// google-ads-sitelinks.json, 78 sitelinks, SHA-256 656f2f7c…b08249).
const SITELINK_ANCHORS = {
  "fibra-rj": ["avaliacao", "pagamento", "pu-gelcoat", "restauracao", "trincas-acabamento"],
  "piscinas-rj": ["alto-padrao", "avaliacao", "financiamento", "projeto"],
  "reforma-rj": ["automacao", "avaliacao", "financiamento", "iluminacao-aquecimento", "revestimentos"],
  "vazamento-rj": ["avaliacao", "diagnostico", "estrutura-tubulacao", "pagamento", "reparo"],
};

test("the 12 LP routes are preserved", () => {
  for (const lp of LPS) assert.ok(read(`src/pages/lp/${lp}.astro`).length > 0, lp);
});

test("every sitelink anchor exists exactly once on its LP", () => {
  for (const [lp, anchors] of Object.entries(SITELINK_ANCHORS)) {
    const source = read(`src/pages/lp/${lp}.astro`);
    for (const id of anchors) {
      const count = (source.match(new RegExp(`id="${id}"`, "g")) ?? []).length;
      assert.equal(count, 1, `/lp/${lp}#${id}`);
    }
  }
});

// ------------------------------------------------------------- copy/proof

test("RS-01.2: every LP hero has a neutral alt, no label, badge or provenance marker", () => {
  for (const lp of LPS) {
    const source = read(`src/pages/lp/${lp}.astro`);
    const hero = source.split("\n").find((line) => /hero__image"/.test(line) && /<(Image|img)\b/.test(line));
    assert.ok(hero, `${lp} hero`);
    const alt = hero.match(/alt="([^"]+)"/)?.[1] ?? "";
    assert.ok(alt.length >= 10, `${lp} hero alt present`);
    assert.doesNotMatch(alt, /ilustra|conceitua|gerad|render|\bIA\b|Royal|noss[ao]|equipe|especialista|executad|entregue|client/i, `${lp} hero alt neutral`);
    assert.doesNotMatch(source, /data-image-provenance|IllustrativeImageBadge|data-illustrative-badge/, `${lp} no label/marker`);
  }
  assert.equal(existsSync(new URL("src/components/IllustrativeImageBadge.astro", root)), false);
});

test("no unproven work, team or before/after claims in the LPs and the method page", () => {
  const files = [...LPS.map((lp) => `src/pages/lp/${lp}.astro`), "src/pages/metodo-royal.astro"];
  for (const file of files) {
    // Disclaimers ("não retratam … obras executadas") are allowed.
    const source = read(file).split("\n").filter((line) => !/não retratam/.test(line)).join("\n");
    assert.doesNotMatch(source, /antes e depois|obras? (realizad|executad|entregu)|projetos (realizad|executad|entregues)|clientes satisfeitos/i, file);
    assert.doesNotMatch(source, /alt(=|: )["'][^"']*(antes da intervenção|equipe Royal|nossa equipe)/i, file);
    assert.doesNotMatch(source, /alt="(Especialista|Mergulhador realizando|Reforma de piscina de alto padrão)/, file);
    assert.doesNotMatch(source, /materiais premium|visual premium|acabamentos? (de excelência|premium)|pastilhas premium/i, file);
  }
  // RS-01.2: no note any more, so the method images must not suggest the team.
  const metodo = read("src/pages/metodo-royal.astro");
  for (const m of metodo.matchAll(/alt: "([^"]+)"/g)) {
    assert.doesNotMatch(m[1], /equipe|supervisor|especialista|Royal|noss[ao]|ilustra/i, `metodo alt: ${m[1]}`);
  }
  // Stage galleries read as typical service stages, never as one job's before/after.
  for (const lp of ["reforma", "reforma-rj"]) {
    const alts = [...read(`src/pages/lp/${lp}.astro`).matchAll(/alt: '([^']+)'/g)].map((m) => m[1]);
    assert.equal(alts.length, 4, lp);
    for (const alt of alts) assert.match(alt, /^Etapa típica de reforma: /, `${lp}: ${alt}`);
  }
  for (const lp of ["fibra", "fibra-rj"]) {
    const alts = [...read(`src/pages/lp/${lp}.astro`).matchAll(/alt: '([^']+)'/g)].map((m) => m[1]);
    assert.equal(alts.length, 3, lp);
    for (const alt of alts) assert.match(alt, /^Etapa típica de recuperação de fibra: /, `${lp}: ${alt}`);
  }
});

test("RS-01.2: zero AI / illustration references in public source and public file names", () => {
  const words = /Imagem ilustrativa|Imagens ilustrativas|ilustrativ|ilustraç|conceitua|intelig[eê]ncia artificial|gerad[ao]s? (por|com) (IA|intelig)|imagem gerada|\brenders?\b|data-image-provenance|data-illustrative-badge|illustrative-badge|trainedAlgorithmicMedia/i;
  const acronyms = /\bIA\b|\bAI\b/;
  const walk = (dir) => readdirSync(new URL(dir, root), { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
  const strip = (t) => t.replace(/<!--[\s\S]*?-->/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "");
  const files = ["src/pages", "src/components", "src/layouts"].flatMap(walk).filter((f) => /\.astro$/.test(f));
  assert.ok(files.length > 30, `scanned ${files.length}`);
  // ROYAL-LP-01: Marco aprovou em 2026-12-26 a legenda da foto de detalhe tal como no Preview.
  // Vale só para esta frase, neste arquivo.
  const approved = { "src/pages/lp/troca-subaquatica.astro": "Detalhe ilustrativo da aplicação subaquática" };
  for (const f of files) {
    // `Astro.slots.render` é o nome da função do Astro, não um "render" de imagem.
    const text = strip(read(f)).replace(approved[f] ?? "\u0000", "").replace("Astro.slots.render(", "");
    assert.doesNotMatch(text, words, f);
    assert.doesNotMatch(text, acronyms, f);
  }
  for (const f of [...walk("public"), ...walk("src/assets")]) {
    const name = f.split("/").pop();
    assert.doesNotMatch(name, /ilustra|conceit|gerad|render|illustr|generated/i, f);
    assert.doesNotMatch(name, /(^|[_.-])(ia|ai)([_.-]|$)/i, f);
  }
  for (const f of ["src/components/LPFooter.astro", "src/components/GaleriaZoom.astro", "src/pages/index.astro", "src/components/site/SegmentContextPage.astro", "src/pages/sobre.astro", "src/pages/metodo-royal.astro"]) {
    assert.doesNotMatch(strip(read(f)), /não retratam/, f);
  }
});

test("Gel Coat/PU are presented as alternatives defined by technical evaluation", () => {
  for (const lp of ["fibra", "fibra-rj"]) {
    const source = read(`src/pages/lp/${lp}.astro`);
    assert.match(source, /quando aplicável/);
    assert.match(source, /alternativas avaliadas tecnicamente/);
    assert.match(source, /nenhuma delas se aplica/);
    assert.doesNotMatch(source, /garantia de \d+|Aplicação de gel coat Royal Splash/i);
  }
  assert.match(read("src/pages/lp/fibra-rj.astro"), /id="pu-gelcoat"/);
});

// RS-02.14-M6: só as quatro LPs RJ citam 60x/12x, com a condição na mesma frase; fora delas, a proibição continua.
test("no 60x, 12x or fixed installment promise outside the conditioned sentences of the RJ LPs", () => {
  const conditioned = [
    "Financiamento em até 60x, sujeito à análise e aprovação de crédito e às condições efetivamente oferecidas na proposta.",
    "Pagamento no cartão em até 12x, conforme as condições da operadora e da proposta.",
  ];
  const fixed = /\b(60|48|36|24|18|12|10)\s?(x|vezes)\b|em até \d+\s?(x|vezes|parcelas)|sem juros|parcelamento fixo/i;
  const files = [
    ...LPS.map((lp) => `src/pages/lp/${lp}.astro`),
    "src/pages/index.astro", "src/pages/servicos.astro", "src/pages/sobre.astro",
    "src/pages/corporativo.astro", "src/pages/inicie-seu-projeto.astro", "src/pages/metodo-royal.astro",
    "src/components/BotaoWhatsapp.astro", "src/components/LPFooter.astro",
  ];
  for (const file of files) {
    const text = /-rj\.astro$/.test(file) ? conditioned.reduce((source, sentence) => source.replace(sentence, ""), read(file)) : read(file);
    assert.doesNotMatch(text, fixed, file);
  }
  for (const lp of ["piscinas-rj", "reforma-rj", "fibra-rj", "vazamento-rj"]) {
    assert.match(read(`src/pages/lp/${lp}.astro`), /apresentadas na proposta/, lp);
  }
});
