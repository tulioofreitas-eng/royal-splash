import {
  normalizeConversionOrigin,
  normalizeConversionPageRef,
} from "../../conversion/origin.ts";
import {
  SITE_LEAD_SCHEMA_VERSION,
  ROYAL_PRIVACY_R1,
  SITE_LEAD_TIMELINES,
  type SiteLeadTimeline,
  type GrowthAttribution,
  type SiteLeadIngress,
} from "../../domains/leads/contracts.ts";
import {
  InvalidGrowthAttributionError,
  normalizeGrowthAttribution,
} from "../../growth/attribution.ts";
import { normalizeBrPhone } from "../../growth/br-phone.ts";
import { ACCEPTED_POLICY_REFS } from "../../privacy/policy.ts";

export interface SiteLeadRequestPayload {
  submissionRef?: unknown;
  consentCapturedAt?: unknown;
  projectContext?: unknown;
  projectNeed?: unknown;
  timeline?: unknown;
  city?: unknown;
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  consent?: unknown;
  policyRef?: unknown;
  source?: unknown;
  pageRef?: unknown;
  message?: unknown;
  attribution?: unknown;
}

const CLIENT_CLOCK_SKEW_TOLERANCE_MS = 5 * 60 * 1_000;

export class InvalidSiteLeadSubmissionError extends Error {
  constructor() {
    super("Invalid site lead submission.");
    this.name = "InvalidSiteLeadSubmissionError";
  }
}

/** RS-02.14-M3.1 — telefone informado, mas fora da regra de `br-phone.ts`. */
export class InvalidSiteLeadPhoneError extends InvalidSiteLeadSubmissionError {
  constructor() {
    super();
    this.name = "InvalidSiteLeadPhoneError";
  }
}

/** RS-02.14-M4 — versão da Política que não está na lista aceita. */
export class InvalidSiteLeadPolicyError extends InvalidSiteLeadSubmissionError {
  constructor() {
    super();
    this.name = "InvalidSiteLeadPolicyError";
  }
}

/** Sem versão: página aberta antes da r2, que mostrava a r1. */
function normalizedPolicyRef(value: unknown): string {
  if (value === undefined) return ROYAL_PRIVACY_R1;
  if (typeof value !== "string" || !ACCEPTED_POLICY_REFS.includes(value)) {
    throw new InvalidSiteLeadPolicyError();
  }
  return value;
}

/** Ausente ou em branco → undefined; qualquer outro valor precisa ser um telefone válido. */
function normalizedPhone(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "string" && !value.trim()) return undefined;

  const phone = typeof value === "string" ? normalizeBrPhone(value) : null;
  if (!phone) throw new InvalidSiteLeadPhoneError();
  return phone;
}

function normalizedText(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const result = value.trim();
  return result || undefined;
}

function isClearlyValidEmail(value: string): boolean {
  const separatorIndex = value.indexOf("@");

  return (
    !/\s/.test(value) &&
    separatorIndex > 0 &&
    separatorIndex === value.lastIndexOf("@") &&
    separatorIndex < value.length - 1
  );
}

function contextLabel(value: string): string | undefined {
  if (value === "residencial") {
    return "Residencial";
  }

  if (value === "corporativo_institucional") {
    return "Corporativo / Institucional";
  }

  return undefined;
}

export function normalizeSiteLeadRequest(
  body: SiteLeadRequestPayload,
): SiteLeadIngress {
  const submissionRef = normalizedText(body.submissionRef);
  const consentCapturedAt = normalizedText(
    body.consentCapturedAt,
  );
  const projectContext = normalizedText(body.projectContext);
  const projectNeed = normalizedText(body.projectNeed);
  const timelineCandidate = normalizedText(body.timeline);
  if (
    timelineCandidate &&
    !SITE_LEAD_TIMELINES.includes(
      timelineCandidate as SiteLeadTimeline,
    )
  ) {
    throw new InvalidSiteLeadSubmissionError();
  }
  const timeline = timelineCandidate as SiteLeadTimeline | undefined;
  const city = normalizedText(body.city);
  const name = normalizedText(body.name);
  const email = normalizedText(body.email);
  const message = normalizedText(body.message);
  const context = projectContext
    ? contextLabel(projectContext)
    : undefined;

  if (
    !submissionRef ||
    !consentCapturedAt ||
    !context ||
    !name ||
    (!email && !normalizedText(body.phone)) ||
    (email && !isClearlyValidEmail(email)) ||
    body.consent !== true
  ) {
    throw new InvalidSiteLeadSubmissionError();
  }

  const phone = normalizedPhone(body.phone);
  const policyRef = normalizedPolicyRef(body.policyRef);

  const conversionOrigin = normalizeConversionOrigin({
    source: body.source,
    pageRef: body.pageRef,
  });
  const pageRef =
    normalizeConversionPageRef(body.pageRef) ??
    "/inicie-seu-projeto";
  let attribution: GrowthAttribution | undefined;

  try {
    // P0.1: tolerate visitor clock skew. A first touch stamped a few minutes
    // "in the future" (device clock ahead of the server) must not discard the
    // whole lead. The 30-day retention edge moves by the same few minutes.
    attribution = normalizeGrowthAttribution(
      body.attribution,
      new Date(Date.now() + CLIENT_CLOCK_SKEW_TOLERANCE_MS),
    );
  } catch (error) {
    if (error instanceof InvalidGrowthAttributionError) {
      throw new InvalidSiteLeadSubmissionError();
    }

    throw error;
  }

  const serviceRefByPage: Record<string, string> = {
    "/lp/reforma-rj": "reforma_alvenaria",
    "/lp/piscinas-rj": "construcao",
    "/lp/fibra-rj": "revitalizacao_fibra",
    "/lp/vazamento-rj": "vazamento",
    // P0: general LPs now record leads too; reuse the same canonical codes.
    "/lp/corporativo": "piscinas_comerciais",
    "/lp/piscinas": "construcao",
    "/lp/reforma": "reforma_alvenaria",
    "/lp/lazer": "lazer_completo",
    "/lp/fibra": "revitalizacao_fibra",
    "/lp/vazamento": "vazamento",
    // Sem código próprio no Atlas: "Áreas externas, saunas e spas" é a descrição deste.
    "/lp/sauna": "lazer_completo",
    "/lp/reparo-subaquatico": "reparo_subaquatico",
    // Mesmo serviço operacional; a página de origem separa a troca nos relatórios.
    "/lp/troca-subaquatica": "reparo_subaquatico",
  };

  const serviceRef = serviceRefByPage[body.pageRef as string];

  const buildDescription = (context: string, projectNeed: string | undefined): string => {
    const parts = [`Contexto: ${context}`];
    if (projectNeed) {
      parts.push(`Necessidade: ${projectNeed}`);
    }
    return parts.join(". ");
  };

  return {
    schemaVersion: SITE_LEAD_SCHEMA_VERSION,
    submissionRef,
    contact: {
      name,
      ...(email ? { email } : {}),
      ...(phone ? { phone } : {}),
    },
    ...(city ? { city } : {}),
    interest: {
      ...(serviceRef ? { serviceRef } : {}),
      description: buildDescription(context, projectNeed),
      ...(timeline ? { timeline } : {}),
    },
    acquisition: {
      ingressChannel: "site_form",
      ...(conversionOrigin.source
        ? { source: conversionOrigin.source }
        : {}),
      pageRef,
    },
    ...(message ? { message } : {}),
    ...(attribution ? { attribution } : {}),
    consent: {
      state: "granted",
      policyRef,
      capturedAt: consentCapturedAt,
    },
  };
}

/**
 * RS-01 — advertising attribution (UTM and Google click identifiers) is kept
 * only when the request carries Marketing consent
 * (`X-Royal-Marketing-Consent: granted`, sent by the browser only when the
 * production consent runtime records it). Otherwise it is removed before
 * the lead reaches any adapter. The lead itself is never rejected for this.
 */
export function applyMarketingConsentToLead(
  lead: SiteLeadIngress,
  marketingConsentGranted: boolean,
): SiteLeadIngress {
  if (marketingConsentGranted || lead.attribution === undefined) {
    return lead;
  }

  const { attribution: _withheld, ...withoutAttribution } = lead;
  return withoutAttribution;
}
