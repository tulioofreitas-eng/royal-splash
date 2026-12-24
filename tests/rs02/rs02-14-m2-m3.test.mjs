import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { normalizeBrPhone } from "../../src/growth/br-phone.ts";

const read = (path) => readFileSync(path, "utf8");
const MOBILE = "(21) 98765-4321";

test("RS-02.14-M3: every way of typing the same number gives a single format", () => {
  for (const typed of [
    MOBILE, "21987654321", "21 98765 4321", "21.98765.4321", " (21)98765-4321 ", "+55 21 98765-4321", "+55 (21) 98765-4321",
    "5521987654321", "0055 21 98765-4321", "021 98765-4321", "+55 021 98765-4321", "+55 (021) 98765-4321",
  ]) assert.equal(normalizeBrPhone(typed), MOBILE, typed);

  assert.equal(normalizeBrPhone("(21) 3456-7890"), "(21) 3456-7890");
  assert.equal(normalizeBrPhone("+55 21 3456-7890"), "(21) 3456-7890");
  assert.equal(normalizeBrPhone("021 3456-7890"), "(21) 3456-7890");
  assert.equal(normalizeBrPhone("(21) 90000-0000"), "(21) 90000-0000");
});

test("RS-02.14-M3: area code 55 is not mistaken for the country code", () => {
  for (const typed of ["55 99123-4567", "(55) 99123-4567", "+55 55 99123-4567", "055 99123-4567"]) {
    assert.equal(normalizeBrPhone(typed), "(55) 99123-4567", typed);
  }
  assert.equal(normalizeBrPhone("55 3222-1234"), "(55) 3222-1234");
});

test("RS-02.14-M3: normalizing twice changes nothing, for all 67 area codes", () => {
  let valid = 0;
  for (let area = 10; area < 100; area += 1) {
    const once = normalizeBrPhone(`${area}987654321`);
    if (!once) continue;
    valid += 1;
    assert.equal(once, `(${area}) 98765-4321`);
    assert.equal(normalizeBrPhone(once), once);
  }
  assert.equal(valid, 67);
});

test("RS-02.14-M3: anything that is not a Brazilian phone with area code is rejected", () => {
  for (const typed of [
    "", "   ", "abc", "sem telefone", "teste@teste.com", "123", "1234567", "0000000", "98765-4321", "(00) 00000-0000",
    "11111111111", "(21) 99999-9999", "(20) 98765-4321", "(21) 88765-4321", "(21) 8876-5432", "(21) 98765-432",
    "(21) 98765-43210", "21 98765-4321 ramal 3", "21 98765-4321 / 21 98765-4322", "+1 212 555 0100",
  ]) assert.equal(normalizeBrPhone(typed), null, typed);
});

test("RS-02.14-M3: both forms validate with the shared rule before any request", () => {
  const modal = read("src/components/BotaoWhatsapp.astro");
  const submit = modal.slice(modal.indexOf("btnEnviar.addEventListener"));
  assert.ok(submit.indexOf("if (!telefone)") > 0);
  assert.ok(submit.indexOf("if (!telefone)") < submit.indexOf("submitMinimalWhatsAppIntake("));
  assert.ok(submit.indexOf("if (!telefone)") < submit.indexOf("registrarClique()"));

  const briefing = read("src/components/lp/BriefingGuiado.astro");
  assert.equal(briefing.match(/normalizeBrPhone\(/g).length, 2, "validation and payload");
});

test("RS-02.14-M2: spacing never depends on 100vw, which counts the scrollbar", () => {
  for (const path of ["src/components/site/HomeManifesto.astro", "src/pages/index.astro", "src/styles/paginas-internas.css"]) {
    assert.doesNotMatch(read(path), /calc\(\(?100vw - var\(--site-layout-content-max\)/, path);
  }
});
