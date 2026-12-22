// RS-02.5 — Método compacto e contato guiado (briefing por cliques), com os ajustes simples:
// rótulos do Role com espaço real, passagem sem a foto que repetia a etapa 05 e WhatsApp que se
// recolhe nas zonas marcadas.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const FORM = "src/components/site/ProjectStartForm.astro";
const HOME = "src/pages/index.astro";

test("briefing: three steps, one question at a time, 01/03 progress, Voltar/Continuar", () => {
  const src = read(FORM);
  assert.equal([...src.matchAll(/<fieldset class="pb-step" data-brief-step="(\d)">/g)].map((m) => m[1]).join(), "1,2,3");
  assert.match(src, /<legend tabindex="-1"><span>01 \/ 03<\/span> O que você quer fazer\?<\/legend>/);
  assert.match(src, /<legend tabindex="-1"><span>02 \/ 03<\/span> Para quando\?<\/legend>/);
  assert.match(src, /<legend tabindex="-1"><span>03 \/ 03<\/span> Como a Royal fala com você\?<\/legend>/);
  assert.match(src, /<p class="pb-progress" aria-hidden="true"><b data-brief-current>01<\/b> \/ 03<\/p>/);
  for (const label of ["Construir piscina", "Reformar", "Problema técnico", "Corporativo"]) assert.match(src, new RegExp(`label: "${label}"`));
  assert.match(src, /\{ value: "corporativo", label: "Corporativo", hint: "[^"]+", tipo: "corporativo" \}/);
  for (const v of ["urgente", "proximos_meses", "aberto"]) assert.match(src, new RegExp(`value: "${v}"`));
  assert.equal(src.split("data-brief-next>Continuar</button>").length - 1, 2);
  assert.equal(src.split("data-brief-back>Voltar</button>").length - 1, 2);
  // Only the guided form is hidden step by step (no JS: all three steps are readable).
  assert.match(src, /\.is-guided \.pb-step\{display:none\}/);
  assert.match(src, /form\.classList\.add\("is-guided"\)/);
  // Pointer clicks advance; arrow keys only select (keyboard click events have detail 0).
  assert.match(src, /event\.detail === 0/);
  // Not the long standard form any more.
  assert.doesNotMatch(src, /<select|name="escala"|Escala aproximada|Questão específica/);
});

test("briefing keeps the authorized submission flow: Atlas route, consent, attribution, dedup, strict receipt, event", () => {
  const src = read(FORM);
  for (const name of ["nome", "tipo_projeto", "prazo", "questao", "cidade", "telefone", "email", "consentimento"]) assert.match(src, new RegExp(`name="${name}"`));
  assert.match(src, /<form data-project-start-form novalidate>/);
  assert.equal(src.split('fetch("/api/site-lead"').length - 1, 1);
  assert.equal(src.split("crypto.randomUUID()").length - 1, 1);
  assert.match(src, /composedSubmission\.fingerprint !== fingerprint/);
  assert.match(src, /collectConsentedAttribution\(window, now\)/);
  assert.match(src, /\.\.\.getMeasurementRequestHeaders\(window\)/);
  assert.match(src, /consentCapturedAt: now\.toISOString\(\)/);
  assert.match(src, /typeof caseId !== "string"/);
  assert.match(src, /typeof replay !== "boolean"/);
  assert.ok(src.indexOf('new CustomEvent("site:lead-submitted"') > src.indexOf('typeof caseId !== "string"'));
  assert.ok(src.indexOf('new CustomEvent("site:lead-submitted"') < src.indexOf("} catch (e) {"));
  assert.match(src, /type="submit">Enviar contexto do projeto<\/button>/);
  assert.match(src, /<button type="button"[^>]*data-open-whatsapp[^>]*>Continuar pelo WhatsApp<\/button>/);
  assert.match(src, /if \(!fields\.consentimento\.checked\) errors\.push/);
  // Analytics carry no personal or free-text values.
  const calls = [...src.matchAll(/track\(([^;]+)\);/g)].map((m) => m[0]).join("\n");
  assert.doesNotMatch(calls, /fields\.(nome|questao|cidade|email|telefone)\.value|lastMessage/);
  // The home preset only ever selects one of the four rendered choices.
  assert.match(src, /input\[name="objetivo"\]\[value="\$\{CSS\.escape\(preset\)\}"\]/);
  // WhatsApp message carries the briefing choice.
  assert.match(read("src/utils/whatsapp-composer.ts"), /if \(objetivo\) lines\.push\(`Objetivo: \$\{objetivo\}`\);/);
  // Page copy no longer describes the old WhatsApp-first flow.
  const page = read("src/pages/inicie-seu-projeto.astro");
  assert.match(page, /<ProjectStartForm \/>/);
  assert.doesNotMatch(page, /Ao continuar, o WhatsApp abre/);
});

test("home 'Inicie' answers step 01/03 with one click and continues on /inicie-seu-projeto", () => {
  const home = read(HOME);
  const choices = [...home.match(/const objetivos=\[(.*?)\] as const;/)[1].matchAll(/\["([a-z]+)","([^"]+)"/g)].map((m) => [m[1], m[2]]);
  // RS-02.6: quinta escolha "Outros serviços relacionados" (item 2 da ordem).
  assert.deepEqual(choices, [["construir", "Construir piscina"], ["reformar", "Reformar"], ["problema", "Problema técnico"], ["corporativo", "Corporativo"], ["outros", "Outros serviços relacionados"]]);
  const form = read(FORM);
  for (const [value] of choices) assert.match(form, new RegExp(`value: "${value}"`));
  assert.match(home, /<span>01 \/ 03<\/span> O que você quer fazer\?/);
  assert.match(home, /href=\{`\/inicie-seu-projeto\?objetivo=\$\{value\}`\} data-analytics-cta data-analytics-component="home_final_brief_choice" data-analytics-subject=\{value\} data-analytics-channel="site_form"/);
  assert.match(home, /href="\/inicie-seu-projeto"[^>]*>Fale com a Royal<\/a>/);
  assert.doesNotMatch(home, /ProjectStartForm/);
});

test("simple fixes: Role labels with real spaces, passage without the repeated stage-05 photo", () => {
  const role = read("src/components/site/PiscinaNasce.astro");
  assert.match(role, /<span class="nasce-rail-num" aria-hidden="true">\{pad\(i \+ 1\)\}<\/span>\{" "\}/);
  assert.match(role, /<span class="nasce-num" aria-hidden="true">\{pad\(i \+ 1\)\}<\/span>\{" "\}/);
  assert.match(role, /\{e\.titulo\}<\/strong>\{" "\}/);
  const royal = read("src/components/site/HomeQuemProjeta.astro");
  assert.doesNotMatch(royal, /passagem-entardecer|hn-pass__fig/);
  assert.match(royal, /<b>01<\/b> A Royal/);
  const json = JSON.parse(read("docs/image-provenance-p0.json"));
  const entry = json.find((e) => e.file === "src/assets/home/passagem-entardecer.jpg");
  assert.equal(entry.category, "retirada");
  assert.deepEqual(entry.usedIn, []);
});

test("floating WhatsApp tucks away only over marked zones and stays visible on load", () => {
  const wa = read("src/components/site/PersistentWhatsApp.astro");
  assert.match(wa, /rootMargin: "-82% 0px 0px 0px"/);
  assert.match(wa, /dataset\.waAvoid !== "mobile" \|\| mobile\.matches/);
  assert.match(wa, /\.persistent-whatsapp\.is-tucked\{opacity:0;visibility:hidden;pointer-events:none/);
  assert.doesNotMatch(wa, /class="persistent-whatsapp is-tucked"/);
  assert.match(read("src/components/site/PiscinaNasce.astro"), /<nav class="nasce-rail" aria-label="Etapas da piscina" data-wa-avoid>/);
  assert.match(read("src/components/site/HomeQuemProjeta.astro"), /<div class="hn-pass__rail" data-wa-avoid>/);
  assert.match(read(HOME), /class="home-final__choices"[^>]*data-wa-avoid/);
  assert.equal(read(FORM).split('<div class="pb-nav" data-wa-avoid="mobile">').length - 1, 3);
});
