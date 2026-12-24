import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  InvalidSiteLeadPhoneError,
  InvalidSiteLeadSubmissionError,
  normalizeSiteLeadRequest,
} from "../../src/integrations/leads/normalize-site-lead-request.ts";

const MOBILE = "(21) 98765-4321";
const body = (changes = {}) => ({
  submissionRef: "11111111-1111-4111-8111-111111111111",
  consentCapturedAt: new Date().toISOString(),
  projectContext: "residencial",
  projectNeed: "Teste local",
  name: "Teste Local",
  consent: true,
  source: "site",
  pageRef: "/lp/reforma-rj",
  ...changes,
});

test("RS-02.14-M3.1: the server accepts every valid way of typing and forwards one format", () => {
  for (const phone of [MOBILE, "21987654321", "+55 21 98765-4321", "5521987654321", "021 98765-4321", "+55 (021) 98765-4321"]) {
    assert.equal(normalizeSiteLeadRequest(body({ phone })).contact.phone, MOBILE, phone);
  }
  assert.equal(normalizeSiteLeadRequest(body({ phone: "(21) 3456-7890" })).contact.phone, "(21) 3456-7890");
});

test("RS-02.14-M3.1: the server rejects an invalid phone, even with a valid e-mail", () => {
  for (const phone of ["abc", "1234567", "98765-4321", "(20) 98765-4321", "(00) 00000-0000", "(21) 88765-4321", "+1 212 555 0100", 21987654321, {}, [MOBILE], true]) {
    assert.throws(() => normalizeSiteLeadRequest(body({ phone, email: "teste@example.com" })), InvalidSiteLeadPhoneError, String(phone));
  }
});

test("RS-02.14-M3.1: e-mail alone stays valid and a contact is still required", () => {
  for (const phone of [undefined, null, "", "   "]) {
    assert.deepEqual(normalizeSiteLeadRequest(body({ phone, email: "teste@example.com" })).contact, { name: "Teste Local", email: "teste@example.com" });
    assert.throws(() => normalizeSiteLeadRequest(body({ phone })), InvalidSiteLeadSubmissionError);
  }
});

test("RS-02.14-M3.1: missing consent is reported before the phone", () => {
  assert.throws(
    () => normalizeSiteLeadRequest(body({ phone: "abc", consent: false })),
    (error) => error instanceof InvalidSiteLeadSubmissionError && !(error instanceof InvalidSiteLeadPhoneError),
  );
});

test("RS-02.14-M3.1: the route validates before choosing any provider, and answers with its own code", () => {
  const route = readFileSync("src/pages/api/site-lead.ts", "utf8");
  assert.ok(route.indexOf("normalizeSiteLeadRequest(body)") < route.indexOf("resolveLeadProvider(environment"));
  assert.ok(route.indexOf("adapter.submit(lead)") < route.indexOf("await sendOpenAILeadCreated("));
  assert.match(route, /InvalidSiteLeadPhoneError\) \{\s+return jsonResponse\(\{ error: "invalid_phone" \}, 400\)/);
});

test("RS-02.14-M3.1: the project form uses the shared rule in validation and payload", () => {
  assert.equal(readFileSync("src/components/site/ProjectStartForm.astro", "utf8").match(/normalizeBrPhone\(/g).length, 2);
});
