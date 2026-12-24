/**
 * Provider-independent Site Engine contract for normalized lead ingress.
 *
 * This contract represents the information produced by Site conversion
 * surfaces before any external-provider adapter receives it.
 *
 * It does not define persistence, CRM workflow, analytics delivery,
 * provider payloads or Royal-specific infrastructure identifiers.
 */

export const SITE_LEAD_SCHEMA_VERSION = "site-lead.v1" as const;
export const ROYAL_PRIVACY_R1 = "royal-privacy-r1" as const;
export const SITE_LEAD_TIMELINES = [
  "urgente",
  "proximos_meses",
  "aberto",
] as const;

export type SiteLeadTimeline = (typeof SITE_LEAD_TIMELINES)[number];

export const LEAD_INGRESS_CHANNELS = [
  "site_form",
  "landing_form",
  "whatsapp",
] as const;

export type LeadIngressChannel =
  (typeof LEAD_INGRESS_CHANNELS)[number];

export const LEAD_CONSENT_STATES = [
  "granted",
  "not_recorded",
] as const;

export type LeadConsentState =
  (typeof LEAD_CONSENT_STATES)[number];

export interface SiteLeadContact {
  name: string;
  email?: string;
  phone?: string;
}

export interface SiteLeadInterest {
  serviceRef?: string;
  description?: string;
  timeline?: SiteLeadTimeline;
}

export interface SiteLeadAcquisitionContext {
  ingressChannel: LeadIngressChannel;
  source?: string;
  campaignRef?: string;
  pageRef?: string;
}

export const GROWTH_MEDIUM_ALLOW = [
  "paid_search",
  "paid_social",
  "organic_search",
  "organic_social",
  "referral",
  "direct",
] as const;

export const GROWTH_SOURCE_ALLOW = [
  "google",
  "meta",
  "instagram",
  "facebook",
  "bing",
  "linkedin",
  "youtube",
  "tiktok",
  "direct",
] as const;

export type GrowthMedium =
  (typeof GROWTH_MEDIUM_ALLOW)[number];

export type GrowthSource =
  (typeof GROWTH_SOURCE_ALLOW)[number];

/**
 * RS-01 — Google Ads click identifiers. Collected only with Marketing
 * consent and carried up to the Atlas adapter boundary. The current Atlas
 * site-origin schema has no field for them, so the Atlas wire payload omits
 * them (see toAtlasSiteOriginAttribution) until a versioned Atlas contract
 * exists.
 */
export const GROWTH_CLICK_ID_KINDS = ["gclid", "gbraid", "wbraid"] as const;

export type GrowthClickIdKind = (typeof GROWTH_CLICK_ID_KINDS)[number];

export interface GrowthClickId {
  kind: GrowthClickIdKind;
  id: string;
}

export interface GrowthFirstTouch {
  campaignRef?: string;
  medium?: GrowthMedium;
  source?: GrowthSource;
  landingPageRef?: string;
  referrerHost?: string;
  click?: GrowthClickId;
  capturedAt: string;
}

export interface GrowthSubmissionTouch {
  campaignRef?: string;
  medium?: GrowthMedium;
  source?: GrowthSource;
  pageRef?: string;
  click?: GrowthClickId;
}

export interface GrowthAttribution {
  firstTouch?: GrowthFirstTouch;
  submissionTouch?: GrowthSubmissionTouch;
}

export interface SiteLeadConsent {
  state: LeadConsentState;
  policyRef?: string;
  capturedAt?: string;
}

export interface SiteLeadIngress {
  schemaVersion: typeof SITE_LEAD_SCHEMA_VERSION;
  submissionRef: string;
  contact: SiteLeadContact;
  city?: string;
  interest?: SiteLeadInterest;
  message?: string;
  acquisition: SiteLeadAcquisitionContext;
  attribution?: GrowthAttribution;
  consent: SiteLeadConsent;
}

export interface SiteLeadCaptureReceipt {
  caseId: string;
  replay: boolean;
  protocol?: string;
}

export interface SiteLeadMockReceipt {
  mock: true;
}

export type SiteLeadIngressReceipt =
  | SiteLeadCaptureReceipt
  | SiteLeadMockReceipt;

export interface SiteLeadIngressPort {
  submit(lead: SiteLeadIngress): Promise<SiteLeadIngressReceipt>;
}
