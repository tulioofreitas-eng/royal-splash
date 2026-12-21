/**
 * RS-02.4 Royal — home narrativa sem excesso (preview only).
 *
 * Covers: section order and anchors (hybrid home: header anchors on the home only,
 * internal pages linked from every section), hero video distinct from the Role
 * stages and lighter than the previous clip, compact manifesto, Residencial in
 * three distinct photos with a no-JS selector, compact Capacidades, lean
 * Corporativo (timeline + comparator in one panel), horizontal Método Royal with
 * progress and deliverables, Quem projeta photo pinned (not to be replaced in
 * this order), passage to Inicie, conversion/tracking preserved, provenance
 * registered and copy rules (no AI/illustration wording, no proof claims, no
 * fixed instalment terms).
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import test from "node:test";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const sha = (path) => createHash("sha256").update(readFileSync(new URL(path, root))).digest("hex");
const strip = (src) => src.replace(/\/\*\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

const HOME = "src/pages/index.astro";
const COMPONENTS = ["HomeManifesto", "HomeResidencial", "HomeCapacidades", "HomeCorporativo", "HomeMetodo", "HomeQuemProjeta"].map((c) => `src/components/site/${c}.astro`);
const BANNED = /ilustrativ|ilustraç|conceitua|intelig[eê]ncia artificial|\bIA\b|imagem gerada|\brenders?\b|obra executada|obras realizadas|nossos clientes|cliente real|prova de obra|Execução real|como prova|Evidência visual|Antes e depois|MTM Group|\b(60|12)\s?x\b|em até \d+\s?(x|vezes|parcelas)|sem juros/i;

test("home order: hero → manifesto → Role → Residencial → Capacidades → Corporativo → Método → Quem projeta → Inicie", () => {
  const home = read(HOME);
  const order = ['class="cinematic-hero"', "<HomeManifesto />", "<PiscinaNasce />", "<HomeResidencial />", "<HomeCapacidades />", "<HomeCorporativo />", "<HomeMetodo />", "<HomeQuemProjeta />", 'id="inicie"'].map((m) => home.indexOf(m));
  assert.ok(order.every((v, i) => v > -1 && (i === 0 || v > order[i - 1])), JSON.stringify(order));
  // The repeated "Duas escalas" cards and the "Escopos" strip left the home (repetition with Role/Residencial/Corporativo).
  assert.doesNotMatch(home, /proof-stage|Duas escalas|03 \/ Escopos/);
});

test("hybrid home: header anchors only on the home, internal pages linked from each section", () => {
  const header = read("src/components/site/SiteHeader.astro");
  assert.match(read(HOME), /<SiteHeader slot="header" visualMode="brand" homeAnchors \/>/);
  for (const [href, anchor] of [["/servicos", "#residencial"], ["/corporativo", "#corporativo"], ["/metodo-royal", "#metodo"], ["/sobre", "#a-royal"]]) {
    assert.match(header, new RegExp(`href: "${href}",\\n    anchor: "${anchor}",`));
  }
  assert.equal((header.match(/href=\{homeAnchors \? item\.anchor : item\.href\}/g) || []).length, 2);
  // Project-start CTA in the header always goes to the form, with its analytics.
  assert.equal((header.match(/href="\/inicie-seu-projeto"/g) || []).length, 2);
  assert.equal((header.match(/data-analytics-channel="site_contact"/g) || []).length, 2);
  // Every other page keeps the default (no homeAnchors).
  for (const page of ["servicos", "corporativo", "metodo-royal", "sobre", "contato", "inicie-seu-projeto"]) {
    assert.doesNotMatch(read(`src/pages/${page}.astro`), /homeAnchors/, page);
  }
  const ids = { residencial: "HomeResidencial", corporativo: "HomeCorporativo", metodo: "HomeMetodo", "a-royal": "HomeQuemProjeta" };
  for (const [id, comp] of Object.entries(ids)) assert.match(read(`src/components/site/${comp}.astro`), new RegExp(`<section id="${id}"`), id);
  assert.match(read(HOME), /<section id="inicie" class="home-final"/);
  // Internal pages linked from the sections (SEO/Ads routes preserved).
  assert.match(read(COMPONENTS[1]), /href="\/servicos"/);
  assert.match(read(COMPONENTS[2]), /href="\/servicos"/);
  assert.match(read(COMPONENTS[3]), /href="\/corporativo"/);
  assert.match(read(COMPONENTS[4]), /href="\/metodo-royal"/);
  assert.match(read(COMPONENTS[5]), /href="\/sobre"/);
});

test("hero: new clip (different scene from the Role stages), lighter than the previous one, desktop-only, paused for reduced motion", () => {
  const home = read(HOME);
  assert.match(home, /import heroVideo from "\.\.\/assets\/home-hero-r3\.mp4";/);
  assert.match(home, /<source src=\{heroVideo\} type="video\/mp4" media="\(min-width: 48rem\)" \/>/);
  assert.match(home, /preload="none"/);
  assert.match(home, /prefers-reduced-motion: reduce\)"\)\.matches\)\{v\.removeAttribute\("autoplay"\);v\.pause\(\)/);
  assert.ok(statSync(new URL("src/assets/home-hero-r3.mp4", root)).size < statSync(new URL("src/assets/home-hero-r2.mp4", root)).size);
  assert.equal(sha("src/assets/home-hero-r3.mp4"), "f6729fb1cfe10576a01bddcb79621cd6e93d3744aa34c997ba1290b84db617b2");
  // Conversion and tracking of the hero and of the final CTA.
  assert.match(home, /class="site-primitive-action site-primitive-action--primary experience-action" href="\/inicie-seu-projeto">Inicie seu projeto</);
  // RS-02.5: "Fale com a Royal" stays (same route and tracking) as the secondary way in, after the briefing choices.
  assert.match(home, /href="\/inicie-seu-projeto" data-analytics-cta data-analytics-component="home_final_project_form" data-analytics-subject="project_start" data-analytics-channel="site_form">Fale com a Royal<\/a>/);
});

test("Residencial: three distinct photos (morning, afternoon, night) and a no-JS radio selector", () => {
  const src = read(COMPONENTS[1]);
  const imports = [...src.matchAll(/import \w+ from "\.\.\/\.\.\/assets\/home\/(residencial-[a-z]+\.\w+)";/g)].map((m) => m[1]);
  assert.deepEqual(imports, ["residencial-manha.webp", "residencial-tarde.jpg", "residencial-noite.jpg"]);
  const digests = imports.map((f) => sha(`src/assets/home/${f}`));
  assert.equal(new Set(digests).size, 3);
  assert.deepEqual([...src.matchAll(/rotulo: "([^"]+)"/g)].map((m) => m[1]), ["Manhã", "Tarde", "Noite"]);
  assert.match(src, /type="radio" name="hn-res-luz"/);
  assert.match(src, /\.hn-res:has\(#hn-res-noite:checked\)/);
  assert.match(src, /aspect-ratio: 4 \/ 3\.1/);
  assert.doesNotMatch(src, /<script/);
});

test("Capacidades is compact: six specialties, one open at a time, no photos", () => {
  const src = read(COMPONENTS[2]);
  assert.deepEqual([...src.matchAll(/\["([A-Z][a-z]+)", "/g)].map((m) => m[1]), ["Piscinas", "Sauna", "Lazer", "Reforma", "Vazamento", "Fibra"]);
  assert.match(src, /<details name="hn-capacidades" open=\{i === 0\}>/);
  assert.doesNotMatch(src, /<Image|<img|<script/);
});

test("Corporativo is lean: bridge, head, and one panel holding the six-phase timeline and the comparator", () => {
  const src = read(COMPONENTS[3]);
  assert.match(src, /class="context-transition hn-ponte"/);
  // The bridge rail joins the two contexts and leads to their internal pages.
  assert.match(src, /<a href="\/servicos">Residencial<\/a><i aria-hidden="true"><\/i><a href="\/corporativo">Corporativo \/ Institucional<\/a>/);
  assert.match(src, /Quando a água é coletiva, o projeto <em>muda de escala\.<\/em>/);
  assert.equal([...src.matchAll(/^  \["[^"]+", "[^"]+"\],$/gm)].length, 6, "six timeline phases");
  assert.match(src, /\["Instalações", "Tubulação em vala externa e casa de máquinas\."\]/);
  assert.equal([...src.matchAll(/^  \["[^"]+", "[^"]+", "[^"]+"\],$/gm)].length, 4, "four comparator rows");
  assert.match(src, /id="hn-corp-linha" checked/);
  assert.match(src, /\.hn-corp:has\(#hn-corp-comparar:checked\) \.hn-corp__view--comparar/);
  // Bridge photo has a contained height (no large photo).
  assert.match(src, /\.hn-ponte__fig \{[^}]*height: clamp\(11rem, 24vw, 15rem\);/);
});

test("Método Royal is horizontal and connected: six official stages, progress line and deliverables", () => {
  // RS-02.5: compact — one short deliverable line for the active stage only, no editorial block per stage.
  const src = read(COMPONENTS[4]);
  const steps = [...src.match(/const steps=\[(.*?)\] as const;/)[1].matchAll(/\["([^"]+)","/g)].map((m) => m[1]);
  assert.deepEqual(steps, ["Entender", "Conceber", "Integrar", "Conduzir", "Executar", "Entregar"]);
  assert.equal([...src.match(/const entregas = \[([\s\S]*?)\];/)[1].matchAll(/^\s+"[^"]+",$/gm)].length, 6);
  assert.match(src, /grid-template-columns: repeat\(var\(--steps\), 1fr\)/);
  for (const [i, w] of [[2, 20], [3, 40], [4, 60], [5, 80], [6, 100]]) assert.match(src, new RegExp(`#hn-met-${i}:checked\\) \\.hn-met__fill \\{ width: ${w}%; \\}`));
  assert.match(src, /<p class="hn-met__out" aria-live="polite">/);
  assert.doesNotMatch(src, /<h3|method-stage__item|Etapa \{pad|hn-met__panel/);
  assert.match(src, /\.hn-met__node:hover \.hn-met__dot/);
  assert.match(src, /\.hn-choice:focus-visible \+ \.hn-met__node \.hn-met__dot/);
});

test("Quem projeta keeps the Muse photo (pinned in this order) and leads into Inicie", () => {
  const src = read(COMPONENTS[5]);
  assert.match(src, /import equipe from "\.\.\/\.\.\/assets\/home\/quem-projeta\.webp";/);
  assert.equal(sha("src/assets/home/quem-projeta.webp"), "946e2419ea40b7fd91b6294cec201987fa3b147cecd3a4b9c07d6a52a1c05534");
  assert.match(src, /Quem projeta também <em>executa\.<\/em>/);
  assert.match(src, /\["01", "Projeto", /);
  assert.match(src, /<a class="hn-pass__label hn-pass__next" href="#inicie">/);
  assert.match(src, /Quem projeta você já conheceu\.<br \/>Agora, <em>a sua água\.<\/em>/);
});

test("manifesto is light: compact type, no scrub script", () => {
  const src = read(COMPONENTS[0]);
  assert.doesNotMatch(src, /<script/);
  assert.match(src, /font: 400 clamp\(1\.55rem, 3\.3vw, 2\.45rem\) \/ 1\.28/);
});

test("reduced motion is honoured by every animated piece of the new home", () => {
  for (const path of [COMPONENTS[1], COMPONENTS[2], COMPONENTS[3], COMPONENTS[4], COMPONENTS[5]]) {
    assert.match(read(path), /prefers-reduced-motion: reduce/, path);
  }
  assert.match(read(COMPONENTS[3]), /!window\.matchMedia\("\(prefers-reduced-motion: reduce\)"\)\.matches/);
  assert.match(read(COMPONENTS[5]), /!window\.matchMedia\("\(prefers-reduced-motion: reduce\)"\)\.matches/);
});

test("new copy has no AI/illustration wording, proof claims or fixed instalment terms", () => {
  for (const path of [HOME, ...COMPONENTS]) assert.doesNotMatch(strip(read(path)), BANNED, path);
});

test("the new home media are in the internal provenance register, never as proof", () => {
  const json = JSON.parse(read("docs/image-provenance-p0.json"));
  const md = read("docs/image-provenance-p0.md");
  const files = ["src/assets/home-hero-r3.mp4", "src/assets/home-hero-r3-poster.jpg", ...["residencial-manha.webp", "residencial-tarde.jpg", "residencial-noite.jpg", "ponte-escala.jpg", "corporativo-uso-coletivo.webp", "quem-projeta.webp", "passagem-entardecer.jpg"].map((f) => `src/assets/home/${f}`)];
  for (const file of files) {
    const entry = json.find((e) => e.file === file);
    assert.ok(entry, `${file} registered`);
    assert.equal(entry.sha256, sha(file), file);
    assert.equal(entry.authorizedProof, false);
    assert.ok(md.includes(entry.sha256), `${file} in md register`);
  }
  // Nothing registered as used by the home that the home no longer imports.
  const homeSrc = [HOME, ...COMPONENTS].map(read).join("\n");
  for (const e of json) {
    if (e.usedIn.includes("src/pages/index.astro")) assert.match(homeSrc, new RegExp(`import \\w+ from "[./]+/assets/${e.file.replace("src/assets/", "").replace(".", "\\.")}"`), e.file);
  }
});
