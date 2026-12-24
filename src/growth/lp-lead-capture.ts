/**
 * P0 — LP lead capture before the WhatsApp handoff.
 *
 * The eight general LPs (/lp/corporativo, fibra, lazer, piscinas, reforma,
 * reparo-subaquatico, sauna, vazamento) used to open WhatsApp without ever
 * recording the request. This module builds the same /api/site-lead payload
 * the RJ structured forms already use, so the lead is persisted (Atlas in
 * production, in-memory mock in preview) before the visitor leaves.
 *
 * Contract:
 * - the request is dispatched before window.open() and never blocks it;
 * - one submissionRef per form + identity, so double submits replay
 *   idempotently in Atlas instead of creating duplicates;
 * - attribution follows the existing consent-aware runtime.
 */

export type LpProjectContext = "residencial" | "corporativo_institucional";

const TIMELINE_ALIASES: Record<string, "urgente" | "proximos_meses" | "aberto"> = {
  urgente: "urgente",
  proximos_meses: "proximos_meses",
  aberto: "aberto",
  // legacy option values still present in cached pages
  imediato: "urgente",
  planejamento: "aberto",
};

export function normalizeLpTimeline(
  value: string | null | undefined,
): "urgente" | "proximos_meses" | "aberto" | undefined {
  const key = value?.trim();
  return key ? TIMELINE_ALIASES[key] : undefined;
}

export function phoneDigits(value: string): string {
  return value.replace(/\D/g, "");
}

/** Brazilian phone with area code: 10 or 11 digits, optional +55. */
export function isValidLpPhone(value: string): boolean {
  const digits = phoneDigits(value).replace(/^55(?=\d{10,11}$)/, "");
  return digits.length === 10 || digits.length === 11;
}

/** Atlas accepts [0-9+().\s-], 7–40 chars; fall back to digits otherwise. */
export function normalizeLpPhone(value: string): string {
  const trimmed = value.trim();
  return /^[0-9+().\s-]{7,40}$/.test(trimmed) ? trimmed : phoneDigits(trimmed);
}

export interface LpLeadInput {
  submissionRef: string;
  capturedAt: string;
  name: string;
  phone: string;
  pageRef: string;
  projectContext: LpProjectContext;
  timeline?: string | null;
  need?: string | null;
  attribution?: Record<string, unknown>;
}

export function buildLpLeadPayload(input: LpLeadInput): Record<string, unknown> {
  const timeline = normalizeLpTimeline(input.timeline);
  const need = input.need?.trim().slice(0, 500);

  return {
    submissionRef: input.submissionRef,
    consentCapturedAt: input.capturedAt,
    projectContext: input.projectContext,
    name: input.name.trim(),
    phone: normalizeLpPhone(input.phone),
    consent: true,
    source: "site",
    pageRef: input.pageRef,
    ...(need ? { projectNeed: need } : {}),
    ...(timeline ? { timeline } : {}),
    ...(input.attribution ? { attribution: input.attribution } : {}),
  };
}

/** Stable key so the same person re-submitting reuses the submissionRef. */
export function lpLeadIdentityKey(name: string, phone: string): string {
  return `${name.trim().toLowerCase()}|${phoneDigits(phone)}`;
}
