import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

import { BRIEFINGS } from "../../src/components/lp/briefing-servicos.ts";
import {
  applyMarketingConsentToLead,
  InvalidSiteLeadPolicyError,
  InvalidSiteLeadSubmissionError,
  normalizeSiteLeadRequest,
} from "../../src/integrations/leads/normalize-site-lead-request.ts";
import { mapSiteLeadToAtlasPayload } from "../../src/integrations/leads/atlas-site-origin-payload.ts";
import { ACCEPTED_POLICY_REFS, PRIVACY_POLICY } from "../../src/privacy/policy.ts";

const read = (path) => readFileSync(path, "utf8");
const PAGE = read("src/pages/politica-de-privacidade.astro");
const REGISTER = read("docs/politica/REGISTRO.md");
const body = PAGE.slice(PAGE.indexOf('<section class="experience-entry"'), PAGE.indexOf("</SiteLayout>"));
const text = body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const FORMS = ["src/components/lp/BriefingGuiado.astro", "src/components/site/ProjectStartForm.astro", "src/components/BotaoWhatsapp.astro"];
const lead = (changes = {}) => ({
  submissionRef: "11111111-1111-4111-8111-111111111111",
  consentCapturedAt: new Date().toISOString(),
  projectContext: "residencial",
  projectNeed: "Teste local",
  name: "Teste Local",
  phone: "(21) 98765-4321",
  consent: true,
  source: "site",
  pageRef: "/lp/reforma-rj",
  ...changes,
});
const recorded = (changes) => mapSiteLeadToAtlasPayload(applyMarketingConsentToLead(normalizeSiteLeadRequest(lead(changes)), false)).consent.policyRef;

test("RS-02.14-M4: page, forms and register share one version and one date", () => {
  assert.equal(PRIVACY_POLICY.ref, "royal-privacy-r2");
  const [year, month, day] = PRIVACY_POLICY.updatedAt.split("-").map(Number);
  assert.equal(new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }), PRIVACY_POLICY.updatedLabel);
  assert.equal(PAGE.match(/<span data-policy-ref>\{ref\}<\/span>/g).length, 2, "top and bottom");
  assert.equal(PAGE.match(/<time datetime=\{updatedAt\}>\{updatedLabel\}<\/time>/g).length, 2, "top and bottom");
  assert.doesNotMatch(body, /royal-privacy-r\d|20\d\d-\d\d-\d\d|\d+ de [a-zç]+ de 20\d\d/, "no second version or date in the text");
  for (const path of FORMS) assert.equal(read(path).match(/policyRef: PRIVACY_POLICY\.ref,/g)?.length, 1, path);
  assert.ok(REGISTER.includes(`## \`${PRIVACY_POLICY.ref}\``));
});

test("RS-02.14-M4: a changed text needs a new fingerprint in the register", () => {
  const fingerprint = createHash("sha256").update(text).digest("hex");
  assert.ok(REGISTER.includes(fingerprint), `texto atual: ${fingerprint}`);
});

test("RS-02.14-M4: the version recorded is the one the person read", () => {
  assert.equal(recorded({ policyRef: "royal-privacy-r2" }), "royal-privacy-r2");
  assert.equal(recorded({}), "royal-privacy-r1", "page opened before r2");
  assert.equal(recorded({ policyRef: "royal-privacy-r1" }), "royal-privacy-r1");
  assert.deepEqual(ACCEPTED_POLICY_REFS, ["royal-privacy-r1", "royal-privacy-r2"]);
  for (const policyRef of ["royal-privacy-r3", "", null, 2, ["royal-privacy-r2"], " royal-privacy-r2"]) {
    assert.throws(() => normalizeSiteLeadRequest(lead({ policyRef })), InvalidSiteLeadPolicyError, String(policyRef));
  }
  assert.throws(
    () => normalizeSiteLeadRequest(lead({ policyRef: "royal-privacy-r2", consent: false })),
    (error) => error instanceof InvalidSiteLeadSubmissionError && !(error instanceof InvalidSiteLeadPolicyError),
    "the version never replaces the confirmation",
  );
});

test("RS-02.14-M4: nothing pending or unproven is stated", () => {
  assert.doesNotMatch(text, /\[C\d|a confirmar|a definir|CNPJ|Endereço:|Encarregado|Resend|12 meses|15 dias|descartamos/i);
  assert.doesNotMatch(text, /não vende|decis(?:ão|ões) exclusivamente automatizad|pessoas autorizadas|credenciais|enviar ofertas|cláusulas/i);
  assert.doesNotMatch(text, /inteligência artificial|\bIA\b|300 segundos|cookie de curta/i);
});

test("RS-02.14-M4: the text matches what the site does", () => {
  for (const supplier of ["Vercel", "Cloudflare", "Supabase", "Google Tag Manager", "Google Analytics 4", "Google Ads", "OpenAI", "WhatsApp/Meta", "StarterFunnels", "Formspree"]) assert.ok(text.includes(supplier), supplier);
  assert.match(text, /executado nos Estados Unidos/);

  // Quatro páginas com janela de WhatsApp: a lista do texto é a do código.
  const withWindow = readdirSync("src/pages/lp").filter((file) => /<BotaoWhatsapp serviceIntent=/.test(read(`src/pages/lp/${file}`))).map((file) => file.replace(".astro", "")).sort();
  assert.deepEqual([...new Set([...body.matchAll(/<code>\/lp\/([a-z-]+)<\/code>/g)].map((match) => match[1]))].sort(), withWindow);
  assert.equal(withWindow.length, 4);

  assert.equal(/residência particular ou em clube, hotel, condomínio ou empresa\./.test(text), Object.values(BRIEFINGS).some((briefing) => "local" in briefing));
  // As ferramentas de medição só entram nas páginas de campanha.
  for (const file of ["index", "obrigado", "inicie-seu-projeto", "contato", "politica-de-privacidade"]) assert.doesNotMatch(read(`src/pages/${file}.astro`), /GTMHead|OpenAIAdsPixel|LandingLayout/, file);
});

test("RS-02.14-M5: one consent text in the three forms, unchecked and required; photo notice beside the upload", () => {
  const label = 'Li a <a href="/politica-de-privacidade" target="_blank" rel="noopener noreferrer">Política de Privacidade</a> e quero que a Royal Splash entre em contato sobre este pedido.';
  for (const path of FORMS) {
    const source = read(path);
    assert.equal(source.split(label).length, 2, path);
    assert.doesNotMatch(source, /Li e concordo|Autorizo o envio|autorizo o/i, path);
    const box = source.match(/<input[^>]*type="checkbox"[^>]*>/)[0];
    assert.match(box, /\brequired\b/, path);
    assert.doesNotMatch(box, /\bchecked\b/, path);
  }
  const [briefing, ...others] = FORMS.map(read);
  assert.match(briefing, /-anexos-help`\}>[^<]*Envie só imagens do local\. Evite fotos com pessoas, principalmente crianças\.<\/p>/);
  for (const source of others) assert.doesNotMatch(source, /type="file"|Envie só imagens/);
});
