import {
  GROWTH_CLICK_ID_KINDS,
  GROWTH_MEDIUM_ALLOW,
  GROWTH_SOURCE_ALLOW,
  type GrowthAttribution,
  type GrowthClickId,
  type GrowthClickIdKind,
  type GrowthFirstTouch,
  type GrowthMedium,
  type GrowthSource,
  type GrowthSubmissionTouch,
} from "../domains/leads/contracts.ts";

export const GROWTH_FIRST_TOUCH_STORAGE_KEY =
  "royal_growth_first_touch.v1" as const;
export const GROWTH_FIRST_TOUCH_STORAGE_VERSION = 1 as const;
export const GROWTH_FIRST_TOUCH_RETENTION_MS =
  30 * 24 * 60 * 60 * 1_000;

const CAMPAIGN_REF_PATTERN = /^[A-Za-z0-9_.:-]+$/;
const REFERRER_HOST_PATTERN =
  /^[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?(\.[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
/** Google click identifiers are URL-safe base64-like tokens. */
const CLICK_ID_PATTERN = /^[A-Za-z0-9_-]+$/;
const CLICK_ID_MIN = 8;
const CLICK_ID_MAX = 256;
const CAMPAIGN_REF_MAX = 200;
const PAGE_REF_MAX = 200;
const REFERRER_HOST_MAX = 253;

interface GrowthFirstTouchStorageRecord {
  version: typeof GROWTH_FIRST_TOUCH_STORAGE_VERSION;
  firstTouch: GrowthFirstTouch;
}

export interface GrowthStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

/**
 * RS-01 — remove persisted advertising attribution (consent withdrawn,
 * absent, expired or invalid). Blocked storage is ignored: the consent
 * guards still fail closed.
 */
export function clearPersistedFirstTouch(
  storage: GrowthStorage | undefined,
): void {
  try {
    storage?.removeItem?.(GROWTH_FIRST_TOUCH_STORAGE_KEY);
  } catch {
    // Storage can be unavailable (private mode, blocked cookies).
  }
}

export interface FirstTouchObservation {
  url: URL;
  referrer?: string;
  now?: Date;
}

export class InvalidGrowthAttributionError extends Error {
  constructor() {
    super("Invalid Growth attribution.");
    this.name = "InvalidGrowthAttributionError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasOnlyKeys(
  value: Record<string, unknown>,
  keys: readonly string[],
): boolean {
  return Object.keys(value).every((key) => keys.includes(key));
}

function optionalText(
  value: unknown,
  maxLength: number,
): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== "string") {
    throw new InvalidGrowthAttributionError();
  }

  const normalized = value.trim();

  if (!normalized) {
    return undefined;
  }

  if (normalized.length > maxLength) {
    throw new InvalidGrowthAttributionError();
  }

  return normalized;
}

function normalizeCampaignRef(value: unknown): string | undefined {
  const normalized = optionalText(value, CAMPAIGN_REF_MAX);

  if (normalized && !CAMPAIGN_REF_PATTERN.test(normalized)) {
    throw new InvalidGrowthAttributionError();
  }

  return normalized;
}

function normalizePathRef(value: unknown): string | undefined {
  const normalized = optionalText(value, PAGE_REF_MAX);

  if (
    normalized &&
    (normalized.includes("?") || normalized.includes("://"))
  ) {
    throw new InvalidGrowthAttributionError();
  }

  return normalized;
}

function normalizeReferrerHost(value: unknown): string | undefined {
  const normalized = optionalText(value, REFERRER_HOST_MAX);

  if (normalized && !REFERRER_HOST_PATTERN.test(normalized)) {
    throw new InvalidGrowthAttributionError();
  }

  return normalized;
}

function normalizeMedium(value: unknown): GrowthMedium | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (
    typeof value !== "string" ||
    !GROWTH_MEDIUM_ALLOW.includes(value as GrowthMedium)
  ) {
    throw new InvalidGrowthAttributionError();
  }

  return value as GrowthMedium;
}

function normalizeSource(value: unknown): GrowthSource | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (
    typeof value !== "string" ||
    !GROWTH_SOURCE_ALLOW.includes(value as GrowthSource)
  ) {
    throw new InvalidGrowthAttributionError();
  }

  return value as GrowthSource;
}

function normalizeClickId(value: unknown): GrowthClickId | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (
    !isRecord(value) ||
    !hasOnlyKeys(value, ["kind", "id"]) ||
    typeof value.kind !== "string" ||
    !GROWTH_CLICK_ID_KINDS.includes(value.kind as GrowthClickIdKind) ||
    typeof value.id !== "string" ||
    value.id.length < CLICK_ID_MIN ||
    value.id.length > CLICK_ID_MAX ||
    !CLICK_ID_PATTERN.test(value.id)
  ) {
    throw new InvalidGrowthAttributionError();
  }

  return { kind: value.kind as GrowthClickIdKind, id: value.id };
}

function normalizeCapturedAt(
  value: unknown,
  now: Date,
  enforceRetention: boolean,
): string {
  if (typeof value !== "string") {
    throw new InvalidGrowthAttributionError();
  }

  const capturedAtMs = Date.parse(value);
  const ageMs = now.getTime() - capturedAtMs;

  if (
    !Number.isFinite(capturedAtMs) ||
    (enforceRetention &&
      (ageMs < 0 || ageMs > GROWTH_FIRST_TOUCH_RETENTION_MS))
  ) {
    throw new InvalidGrowthAttributionError();
  }

  return value;
}

function normalizeFirstTouch(
  value: unknown,
  now: Date,
  enforceRetention: boolean,
): GrowthFirstTouch {
  if (
    !isRecord(value) ||
    !hasOnlyKeys(value, [
      "campaignRef",
      "medium",
      "source",
      "landingPageRef",
      "referrerHost",
      "click",
      "capturedAt",
    ])
  ) {
    throw new InvalidGrowthAttributionError();
  }

  const capturedAt = normalizeCapturedAt(
    value.capturedAt,
    now,
    enforceRetention,
  );
  const campaignRef = normalizeCampaignRef(value.campaignRef);
  const medium = normalizeMedium(value.medium);
  const source = normalizeSource(value.source);
  const landingPageRef = normalizePathRef(value.landingPageRef);
  const referrerHost = normalizeReferrerHost(value.referrerHost);
  const click = normalizeClickId(value.click);

  return {
    capturedAt,
    ...(campaignRef ? { campaignRef } : {}),
    ...(medium ? { medium } : {}),
    ...(source ? { source } : {}),
    ...(landingPageRef ? { landingPageRef } : {}),
    ...(referrerHost ? { referrerHost } : {}),
    ...(click ? { click } : {}),
  };
}

function normalizeSubmissionTouch(
  value: unknown,
): GrowthSubmissionTouch {
  if (
    !isRecord(value) ||
    !hasOnlyKeys(value, [
      "campaignRef",
      "medium",
      "source",
      "pageRef",
      "click",
    ])
  ) {
    throw new InvalidGrowthAttributionError();
  }

  const campaignRef = normalizeCampaignRef(value.campaignRef);
  const medium = normalizeMedium(value.medium);
  const source = normalizeSource(value.source);
  const pageRef = normalizePathRef(value.pageRef);
  const click = normalizeClickId(value.click);

  if (!campaignRef && !medium && !source && !pageRef && !click) {
    throw new InvalidGrowthAttributionError();
  }

  return {
    ...(campaignRef ? { campaignRef } : {}),
    ...(medium ? { medium } : {}),
    ...(source ? { source } : {}),
    ...(pageRef ? { pageRef } : {}),
    ...(click ? { click } : {}),
  };
}

export function normalizeGrowthAttribution(
  value: unknown,
  now: Date = new Date(),
): GrowthAttribution | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (
    !isRecord(value) ||
    !hasOnlyKeys(value, ["firstTouch", "submissionTouch"])
  ) {
    throw new InvalidGrowthAttributionError();
  }

  const firstTouch = value.firstTouch === undefined
    ? undefined
    : normalizeFirstTouch(value.firstTouch, now, true);
  const submissionTouch = value.submissionTouch === undefined
    ? undefined
    : normalizeSubmissionTouch(value.submissionTouch);

  if (!firstTouch && !submissionTouch) {
    throw new InvalidGrowthAttributionError();
  }

  return {
    ...(firstTouch ? { firstTouch } : {}),
    ...(submissionTouch ? { submissionTouch } : {}),
  };
}

function normalizedUrlMedium(value: string | null): GrowthMedium | undefined {
  const normalized = value?.trim().toLowerCase();

  // Paid links commonly carry utm_medium=cpc/ppc; the canonical contract
  // calls this channel "paid_search". Normalize here, keep the enum.
  if (normalized === "cpc" || normalized === "ppc") {
    return "paid_search";
  }

  return normalized &&
    GROWTH_MEDIUM_ALLOW.includes(normalized as GrowthMedium)
    ? normalized as GrowthMedium
    : undefined;
}

function normalizedUrlSource(value: string | null): GrowthSource | undefined {
  const normalized = value?.trim().toLowerCase();
  return normalized &&
    GROWTH_SOURCE_ALLOW.includes(normalized as GrowthSource)
    ? normalized as GrowthSource
    : undefined;
}

/**
 * P0 — Google Ads tracking template sends utm_campaign={campaignname}, e.g.
 * "RS | Search | Construção de Piscinas RJ | 2026-09". The stored contract
 * (and Atlas) only accepts [A-Za-z0-9_.:-], so such values used to be
 * dropped entirely. Canonicalize at the URL boundary instead: strip accents,
 * collapse every other run of characters into "_", trim, cap length.
 * "RS | Search | Construção de Piscinas RJ | 2026-09"
 *   -> "RS_Search_Construcao_de_Piscinas_RJ_2026-09"
 */
export function canonicalizeCampaignParam(value: string | null | undefined): string | undefined {
  if (typeof value !== "string") return undefined;
  const ascii = value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  const canonical = ascii
    .replace(/[^A-Za-z0-9_.:-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^[_.:-]+|[_.:-]+$/g, "")
    .slice(0, CAMPAIGN_REF_MAX)
    .replace(/[_.:-]+$/g, "");
  return canonical || undefined;
}

function normalizedUrlCampaign(value: string | null): string | undefined {
  try {
    return normalizeCampaignRef(canonicalizeCampaignParam(value));
  } catch {
    return undefined;
  }
}

function normalizedUrlPath(value: string): string | undefined {
  try {
    return normalizePathRef(value);
  } catch {
    return undefined;
  }
}

/**
 * RS-01 — first valid Google click identifier in the URL, in the order
 * gclid > gbraid > wbraid. Repeated or malformed values are ignored rather
 * than guessed.
 */
export function observeClickId(url: URL): GrowthClickId | undefined {
  for (const kind of GROWTH_CLICK_ID_KINDS) {
    const values = url.searchParams.getAll(kind);

    if (values.length !== 1) {
      continue;
    }

    try {
      const click = normalizeClickId({ kind, id: values[0].trim() });

      if (click) {
        return click;
      }
    } catch {
      // Malformed identifier: drop it.
    }
  }

  return undefined;
}

function externalReferrerHost(
  referrer: string | undefined,
  currentUrl: URL,
): string | undefined {
  if (!referrer) {
    return undefined;
  }

  try {
    const referrerUrl = new URL(referrer);

    if (referrerUrl.hostname === currentUrl.hostname) {
      return undefined;
    }

    return normalizeReferrerHost(referrerUrl.hostname);
  } catch {
    return undefined;
  }
}

export function observeFirstTouch(
  observation: FirstTouchObservation,
): GrowthFirstTouch {
  const { url, referrer } = observation;
  const now = observation.now ?? new Date();
  const campaignRef = normalizedUrlCampaign(
    url.searchParams.get("utm_campaign"),
  );
  const medium = normalizedUrlMedium(
    url.searchParams.get("utm_medium"),
  );
  const source = normalizedUrlSource(
    url.searchParams.get("utm_source"),
  );
  const landingPageRef = normalizedUrlPath(url.pathname);
  const referrerHost = externalReferrerHost(referrer, url);
  const click = observeClickId(url);

  return {
    capturedAt: now.toISOString(),
    ...(campaignRef ? { campaignRef } : {}),
    ...(medium ? { medium } : {}),
    ...(source ? { source } : {}),
    ...(landingPageRef ? { landingPageRef } : {}),
    ...(referrerHost ? { referrerHost } : {}),
    ...(click ? { click } : {}),
  };
}

export function observeSubmissionTouch(
  url: URL,
): GrowthSubmissionTouch | undefined {
  const campaignRef = normalizedUrlCampaign(
    url.searchParams.get("utm_campaign"),
  );
  const medium = normalizedUrlMedium(
    url.searchParams.get("utm_medium"),
  );
  const source = normalizedUrlSource(
    url.searchParams.get("utm_source"),
  );
  const pageRef = normalizedUrlPath(url.pathname);
  const click = observeClickId(url);

  if (!campaignRef && !medium && !source && !pageRef && !click) {
    return undefined;
  }

  return {
    ...(campaignRef ? { campaignRef } : {}),
    ...(medium ? { medium } : {}),
    ...(source ? { source } : {}),
    ...(pageRef ? { pageRef } : {}),
    ...(click ? { click } : {}),
  };
}

export function readPersistedFirstTouch(
  storage: GrowthStorage | undefined,
  now: Date = new Date(),
): GrowthFirstTouch | undefined {
  if (!storage) {
    return undefined;
  }

  try {
    const serialized = storage.getItem(
      GROWTH_FIRST_TOUCH_STORAGE_KEY,
    );

    if (!serialized) {
      return undefined;
    }

    const record = JSON.parse(serialized) as unknown;

    if (
      !isRecord(record) ||
      !hasOnlyKeys(record, ["version", "firstTouch"]) ||
      record.version !== GROWTH_FIRST_TOUCH_STORAGE_VERSION
    ) {
      clearPersistedFirstTouch(storage);
      return undefined;
    }

    return normalizeFirstTouch(record.firstTouch, now, true);
  } catch {
    clearPersistedFirstTouch(storage);
    return undefined;
  }
}

export function persistFirstTouchAfterConsent(
  storage: GrowthStorage | undefined,
  candidate: GrowthFirstTouch | undefined,
  now: Date = new Date(),
): GrowthFirstTouch | undefined {
  const existing = readPersistedFirstTouch(storage, now);

  if (existing) {
    return existing;
  }

  if (!storage || !candidate) {
    return undefined;
  }

  try {
    const normalized = normalizeFirstTouch(candidate, now, true);
    const record: GrowthFirstTouchStorageRecord = {
      version: GROWTH_FIRST_TOUCH_STORAGE_VERSION,
      firstTouch: normalized,
    };

    storage.setItem(
      GROWTH_FIRST_TOUCH_STORAGE_KEY,
      JSON.stringify(record),
    );

    return readPersistedFirstTouch(storage, now);
  } catch {
    return undefined;
  }
}

export function composeGrowthAttribution(
  firstTouch: GrowthFirstTouch | undefined,
  submissionTouch: GrowthSubmissionTouch | undefined,
): GrowthAttribution | undefined {
  if (!firstTouch && !submissionTouch) {
    return undefined;
  }

  return {
    ...(firstTouch ? { firstTouch } : {}),
    ...(submissionTouch ? { submissionTouch } : {}),
  };
}

export interface BrowserGrowthAttributionRuntime {
  observe(observation: FirstTouchObservation): GrowthFirstTouch;
  getObservedFirstTouch(): GrowthFirstTouch | undefined;
  readPersisted(now?: Date): GrowthFirstTouch | undefined;
  persistAfterConsent(now?: Date): GrowthFirstTouch | undefined;
  revokeMarketingConsent(): void;
}

/**
 * RS-01 — every read and write of advertising attribution requires
 * Marketing consent at the moment of use. Without it (absent runtime,
 * denied, revoked or throwing) the persisted record is cleared and nothing
 * is returned: fail closed.
 */
export function createBrowserGrowthAttributionRuntime(
  storage: GrowthStorage | undefined,
  hasMarketingConsent: () => boolean = () => false,
): BrowserGrowthAttributionRuntime {
  let observedFirstTouch: GrowthFirstTouch | undefined;

  function marketingAllowed(): boolean {
    try {
      return hasMarketingConsent() === true;
    } catch {
      return false;
    }
  }

  return {
    observe(observation) {
      observedFirstTouch ??= observeFirstTouch(observation);
      return observedFirstTouch;
    },
    getObservedFirstTouch() {
      return observedFirstTouch;
    },
    readPersisted(now = new Date()) {
      if (!marketingAllowed()) {
        clearPersistedFirstTouch(storage);
        return undefined;
      }

      return readPersistedFirstTouch(storage, now);
    },
    persistAfterConsent(now = new Date()) {
      if (!marketingAllowed()) {
        clearPersistedFirstTouch(storage);
        return undefined;
      }

      return persistFirstTouchAfterConsent(
        storage,
        observedFirstTouch,
        now,
      );
    },
    revokeMarketingConsent() {
      observedFirstTouch = undefined;
      clearPersistedFirstTouch(storage);
    },
  };
}

interface MarketingConsentRuntime {
  get?: () => { marketing?: boolean } | null;
}

interface GrowthRuntimeWindow extends Window {
  __royalGrowthAttribution?: BrowserGrowthAttributionRuntime;
  __royalMeasurementConsent?: MarketingConsentRuntime;
}

/**
 * Marketing consent as recorded by the production consent runtime. Preview,
 * test and local builds do not install that runtime, so this is false there.
 */
export function hasBrowserMarketingConsent(browserWindow: Window): boolean {
  try {
    return (
      (browserWindow as GrowthRuntimeWindow).__royalMeasurementConsent
        ?.get?.()?.marketing === true
    );
  } catch {
    return false;
  }
}

export function getBrowserGrowthAttributionRuntime(
  browserWindow: Window,
): BrowserGrowthAttributionRuntime {
  const runtimeWindow = browserWindow as GrowthRuntimeWindow;

  if (!runtimeWindow.__royalGrowthAttribution) {
    let storage: Storage | undefined;

    try {
      storage = browserWindow.localStorage;
    } catch {
      storage = undefined;
    }

    runtimeWindow.__royalGrowthAttribution =
      createBrowserGrowthAttributionRuntime(
        storage,
        () => hasBrowserMarketingConsent(browserWindow),
      );
  }

  return runtimeWindow.__royalGrowthAttribution;
}

/**
 * RS-01 — the single entry point the forms use to attach attribution to a
 * lead. Returns undefined (and clears stored attribution) unless Marketing
 * consent is granted now. With consent, it persists the observed first
 * touch and adds the submission touch (UTM + click identifier) of the
 * current URL.
 */
export function collectConsentedAttribution(
  browserWindow: Window,
  now: Date = new Date(),
): GrowthAttribution | undefined {
  // Attribution must never block a lead: any failure (blocked storage, a
  // replaced or older runtime object) yields "no attribution".
  try {
    const runtime: Partial<BrowserGrowthAttributionRuntime> =
      getBrowserGrowthAttributionRuntime(browserWindow);

    if (!hasBrowserMarketingConsent(browserWindow)) {
      runtime.revokeMarketingConsent?.();
      return undefined;
    }

    const firstTouch =
      runtime.persistAfterConsent?.(now) ?? runtime.readPersisted?.(now);
    const submissionTouch = observeSubmissionTouch(
      new URL(browserWindow.location.href),
    );

    return composeGrowthAttribution(
      firstTouch ?? undefined,
      submissionTouch,
    );
  } catch {
    return undefined;
  }
}

/**
 * RS-01 — projection sent to the Atlas site-origin endpoint. The Atlas
 * schema has no click-identifier field yet, so `click` is removed here and
 * only here: everything up to the adapter keeps it.
 */
export function toAtlasSiteOriginAttribution(
  attribution: GrowthAttribution | undefined,
): GrowthAttribution | undefined {
  if (!attribution) {
    return undefined;
  }

  let firstTouch: GrowthFirstTouch | undefined;
  let submissionTouch: GrowthSubmissionTouch | undefined;

  if (attribution.firstTouch) {
    const { click: _click, ...rest } = attribution.firstTouch;
    firstTouch = rest;
  }

  if (attribution.submissionTouch) {
    const { click: _click, ...rest } = attribution.submissionTouch;
    submissionTouch = Object.keys(rest).length > 0 ? rest : undefined;
  }

  return composeGrowthAttribution(firstTouch, submissionTouch);
}
