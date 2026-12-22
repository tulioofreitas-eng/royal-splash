// RS-02.7 — navegação única, Contato, Instagram, assinatura, hero e Role no celular, defeitos das LPs.
// Contratos de fonte (Node); o comportamento no navegador é verificado pelas ferramentas da ordem.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { paginasDoSite, inicieSeuProjeto } from "../../src/components/site/navegacao.ts";

const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const walk = (dir) => readdirSync(new URL(`../../${dir}`, import.meta.url)).flatMap((n) => {
  const p = `${dir}/${n}`;
  return statSync(new URL(`../../${p}`, import.meta.url)).isDirectory() ? walk(p) : /\.(astro|ts|css|mjs)$/.test(n) ? [p] : [];
});

test("one navigation list feeds the menu (every page) and the footer", () => {
  assert.deepEqual(paginasDoSite.map((i) => [i.label, i.href]), [
    ["Residencial", "/servicos"],
    ["Corporativo / Institucional", "/corporativo"],
    ["Método Royal", "/metodo-royal"],
    ["A Royal", "/sobre"],
    ["Contato", "/contato"],
  ]);
  assert.deepEqual({ ...inicieSeuProjeto }, { href: "/inicie-seu-projeto", label: "Inicie seu projeto" });
  const header = read("src/components/site/SiteHeader.astro");
  const footer = read("src/components/site/SiteFooter.astro");
  assert.equal((header.match(/paginasDoSite\.map/g) || []).length, 2, "desktop and mobile menus");
  assert.match(footer, /\{ href: "\/", label: "Início" \},\s*\.\.\.paginasDoSite,\s*inicieSeuProjeto,\s*\{ href: "\/politica-de-privacidade", label: "Política de Privacidade" \},/);
  for (const page of walk("src/pages")) assert.doesNotMatch(read(page), /homeAnchors/, page);
  assert.doesNotMatch(header, /href="#|data-home-anchor/);
});

test("Instagram is @royalsplash.br everywhere; the old handle is gone", () => {
  for (const f of walk("src")) assert.doesNotMatch(read(f), /royalsplashoficial/, f);
  const contato = read("src/pages/contato.astro");
  assert.match(contato, /note:"@royalsplash\.br",href:"https:\/\/instagram\.com\/royalsplash\.br"/);
  assert.match(read("src/components/site/ProjectStartForm.astro"), /https:\/\/instagram\.com\/royalsplash\.br"/);
});

test("the group signature is one discreet sentence, without link, in the footer and in A Royal", () => {
  const phrase = "Royal Splash — integrante da MTM Group.";
  assert.ok(read("src/components/site/SiteFooter.astro").includes(`<p class="site-footer__relationship">${phrase}</p>`));
  assert.ok(read("src/pages/sobre.astro").includes(`<p class="about-signature">${phrase}</p>`));
});

test("Contato: channels beside the title on desktop, compact WhatsApp card, readable privacy line", () => {
  const src = read("src/pages/contato.astro");
  assert.match(src, /<div class="contact-top"><section class="experience-entry ip-hero/);
  assert.doesNotMatch(src, /grid-row:2\/5/, "the giant gold block is gone");
  assert.match(src, /\.contact-privacy p\{[^}]*color:rgba\(255,255,255,\.76\)/);
  assert.match(src, /aria-labelledby="channels-heading" data-wa-avoid/);
});

test("mobile hero: portrait still under the video, transform-only drift, reduced motion and data saver", () => {
  const home = read("src/pages/index.astro");
  assert.match(home, /import heroPosterMobileSource from "\.\.\/assets\/home-hero-r3-poster-mobile\.jpg";/);
  assert.match(home, /<source media="\(max-width: 47\.99rem\)" srcset=\{heroPosterMobile\.src\} width="560" height="720" \/>/);
  assert.match(home, /data-home-hero-still \/><\/picture><video autoplay muted/);
  assert.match(home, /\(max-width:47\.99rem\) and \(prefers-reduced-motion:no-preference\)\{\.cinematic-hero__still\{[^}]*animation:hero-drift/);
  const frames = home.match(/@keyframes hero-drift\{(.*?\})\}/)[1];
  assert.doesNotMatch(frames, /opacity|filter|width|height/);
  assert.match(home, /is-offscreen \.cinematic-hero__still\{animation-play-state:paused\}/);
  assert.match(home, /n\.saveData\)\{v\.removeAttribute\("autoplay"\);v\.textContent="";v\.load\(\)/);
});

test("Role on portrait phones is one block and never changes the static list or the desktop", () => {
  const src = read("src/components/site/PiscinaNasce.astro");
  const start = src.indexOf("@media (max-width: 47.99rem) and (orientation: portrait) {");
  assert.ok(start > -1);
  const block = src.slice(start, src.indexOf("@media (prefers-reduced-motion: reduce)", start)).replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, selector] of block.matchAll(/([^{}]+)\{/g)) {
    if (selector.includes("@media")) continue;
    for (const part of selector.split(",")) assert.match(part, /\.nasce\.is-scrolly/, part.trim());
  }
  // Photo and water ripple use the same box, so the ripple stays on the pool after the crop.
  assert.match(block, /:global\(\.nasce-image\),\s*\.nasce\.is-scrolly \.nasce-wave \{[^}]*aspect-ratio: 1599 \/ 879;[^}]*translateX\(-42%\)/);
});

test("LPs: only the audited defects were fixed", () => {
  const css = read("src/styles/lp-mobile-convergence.css");
  assert.match(css, /\[class\*="-form__heading"\] > h2 \{ margin-block-end: var\(--site-space-3\); \}/);
  assert.match(css, /\.galeria-zoom-item:nth-child\(3\):last-child \{ grid-column: 1 \/ -1;/);
  assert.match(css, /\.corporativo-cta \.site-primitive-supporting \{ color: rgba\(255, 255, 255, 0\.8\); \}/);
  // RS-02.10: o título das três LPs RJ mudou com a cobertura e o visual aprovados.
  for (const [lp, first] of [["piscinas-rj", "Construção de piscinas"], ["reforma-rj", "Reforma de piscinas"], ["fibra-rj", "Restauração de piscinas de fibra"]]) {
    const src = read(`src/pages/lp/${lp}.astro`);
    assert.ok(src.includes(`<h1>${first} no <em>Rio de Janeiro</em> e Região Metropolitana</h1>`), lp);
  }
});
