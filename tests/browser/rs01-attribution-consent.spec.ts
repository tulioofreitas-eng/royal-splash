/**
 * RS-01 Gate 2 — browser half of the synthetic attribution test.
 *
 * Runs against the local dev server (VERCEL_ENV=preview → in-memory mock
 * lead provider). The production consent runtime is not rendered outside
 * production, so the tests install a stub with the same `get()` contract to
 * simulate the visitor's choice. Synthetic name, phone and click id only.
 * wa.me is never opened (window.open is stubbed) and any request leaving
 * 127.0.0.1 is aborted and recorded.
 */
import { expect, test, type Page, type Request } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SYNTHETIC_GCLID = "RS01-synthetic-gclid_0000000000";
const PAID_QUERY =
  "?utm_source=google&utm_medium=cpc&utm_campaign=RS%20%7C%20Search%20%7C%20Sauna%20%7C%202026-12" +
  `&gclid=${SYNTHETIC_GCLID}`;
const EVIDENCE_DIR = process.env.RS01_EVIDENCE_DIR;

type Captured = { body: Record<string, any>; headers: Record<string, string>; status?: number };

async function prepare(page: Page, marketing: boolean | undefined) {
  const external: string[] = [];
  const leads: Captured[] = [];

  await page.addInitScript((m) => {
    (window as any).open = () => null;
    (window as any).__rs01Opened = 0;
    const realOpen = (window as any).open;
    (window as any).open = (...args: unknown[]) => {
      (window as any).__rs01Opened += 1;
      return realOpen(...args);
    };
    if (m !== undefined) {
      (window as any).__royalMeasurementConsent = {
        get: () => ({ analytics: false, marketing: m }),
      };
    }
  }, marketing);

  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== "127.0.0.1" && url.hostname !== "localhost") {
      external.push(url.origin + url.pathname);
      return route.abort();
    }
    return route.continue();
  });

  page.on("request", (request: Request) => {
    if (new URL(request.url()).pathname === "/api/site-lead") {
      leads.push({ body: JSON.parse(request.postData() ?? "{}"), headers: request.headers() });
    }
  });
  page.on("response", (response) => {
    if (new URL(response.url()).pathname === "/api/site-lead") {
      const last = leads[leads.length - 1];
      if (last) last.status = response.status();
    }
  });

  return { external, leads };
}

async function submitSauna(page: Page) {
  // RS-02.12: briefing por cliques no lugar do formulário que abria o WhatsApp.
  await expect(page.locator("[data-sauna-intake-form]")).toHaveAttribute("data-form-ready", "");
  await page.locator('[data-step="1"] .vz-choice').first().click();
  await page.locator('.vz-choice:has(input[value="aberto"])').click();
  await page.fill("#sauna-nome", "Pessoa Sintética RS01");
  await page.fill("#sauna-telefone", "(21) 90000-0000");
  await page.fill("#sauna-cidade", "Petrópolis");
  await page.check("#sauna-consentimento");
  const response = page.waitForResponse((r) => new URL(r.url()).pathname === "/api/site-lead");
  await page.click("[data-sauna-intake-form] [data-submit-btn]");
  return response;
}

function save(name: string, data: unknown) {
  if (!EVIDENCE_DIR) return;
  mkdirSync(EVIDENCE_DIR, { recursive: true });
  const redacted = JSON.parse(JSON.stringify(data, (k, v) =>
    ["name", "phone", "nome", "telefone"].includes(k) ? "[sintético-redigido]" : v));
  writeFileSync(join(EVIDENCE_DIR, name), JSON.stringify(redacted, null, 2));
}

test("RS-01: with Marketing consent, UTM and gclid travel with the lead and the consent header", async ({ page }) => {
  const { external, leads } = await prepare(page, true);
  await page.goto(`/lp/sauna${PAID_QUERY}`);
  const response = await submitSauna(page);
  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({ mock: true });

  expect(leads).toHaveLength(1);
  const { body, headers } = leads[0];
  expect(headers["x-royal-marketing-consent"]).toBe("granted");
  expect(body.attribution.submissionTouch).toEqual({
    campaignRef: "RS_Search_Sauna_2026-12",
    medium: "paid_search",
    source: "google",
    pageRef: "/lp/sauna",
    click: { kind: "gclid", id: SYNTHETIC_GCLID },
  });
  expect(body.attribution.firstTouch.click).toEqual({ kind: "gclid", id: SYNTHETIC_GCLID });
  const stored = await page.evaluate(() => localStorage.getItem("royal_growth_first_touch.v1"));
  expect(stored).toContain(SYNTHETIC_GCLID);
  expect(external.filter((u) => !u.startsWith("https://wa.me"))).toEqual([]);
  save("gate2-browser-consent-granted.json", { request: { headers: { "x-royal-marketing-consent": headers["x-royal-marketing-consent"] }, body }, responseStatus: response.status(), externalRequestsAborted: external });
});

for (const [label, marketing] of [["no consent runtime (preview/local)", undefined], ["Marketing denied", false]] as const) {
  test(`RS-01: ${label} → lead is recorded without any attribution or stored first touch`, async ({ page }) => {
    const { external, leads } = await prepare(page, marketing);
    await page.goto(`/lp/sauna${PAID_QUERY}`);
    await page.evaluate(() => localStorage.setItem("royal_growth_first_touch.v1", "{\"stale\":true}"));
    const response = await submitSauna(page);
    expect(response.status()).toBe(200);
    expect(leads).toHaveLength(1);
    expect(leads[0].body.attribution).toBeUndefined();
    expect(leads[0].headers["x-royal-marketing-consent"]).toBeUndefined();
    expect(JSON.stringify(leads[0].body)).not.toContain(SYNTHETIC_GCLID);
    expect(await page.evaluate(() => localStorage.getItem("royal_growth_first_touch.v1"))).toBeNull();
    expect(external.filter((u) => !u.startsWith("https://wa.me"))).toEqual([]);
    save(`gate2-browser-${marketing === undefined ? "no-runtime" : "denied"}.json`, { request: { body: leads[0].body }, responseStatus: response.status() });
  });
}

test("RS-01: re-sending the RJ WhatsApp modal reuses the submissionRef and emits intake_created once", async ({ page }) => {
  const { external, leads } = await prepare(page, true);
  await page.goto(`/lp/reforma-rj${PAID_QUERY}`);
  await page.evaluate(() => { (window as any).dataLayer = []; });

  for (let attempt = 0; attempt < 2; attempt += 1) {
    await page.click("#btn-abrir-whatsapp");
    await page.fill("#wa-nome", "Pessoa Sintética RS01");
    await page.fill("#wa-telefone", "(21) 90000-0000");
    await page.check("#wa-consentimento");
    const response = page.waitForResponse((r) => new URL(r.url()).pathname === "/api/site-lead");
    await page.click("#wa-enviar");
    expect((await response).status()).toBe(200);
    await page.waitForTimeout(700); // beyond the 500 ms whatsapp_click window
  }

  expect(leads).toHaveLength(2);
  expect(leads[0].body.submissionRef).toBe(leads[1].body.submissionRef);
  expect(leads[0].body.attribution.submissionTouch.click.id).toBe(SYNTHETIC_GCLID);
  const events = await page.evaluate(() => ((window as any).dataLayer ?? []).map((e: any) => e.event).filter(Boolean));
  expect(events.filter((e: string) => e === "intake_created")).toHaveLength(1);
  expect(external.filter((u) => !u.startsWith("https://wa.me"))).toEqual([]);
  save("gate2-browser-dedup-modal.json", { submissionRefs: leads.map((l) => l.body.submissionRef), dataLayerEvents: events });
});
