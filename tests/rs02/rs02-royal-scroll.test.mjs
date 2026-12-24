/**
 * RS-02 Royal — "Role. A piscina nasce." (preview only).
 *
 * Covers: home order (hero → manifesto → scroll section → 01 escalas), the five
 * fixed-camera stages and their pinned images (Muse zip, controlled crop to the
 * common 1599×879 frame, no resampling), progressive enhancement (static list
 * without JS / with reduced motion), the water ripple confined to stage 05, the
 * six-stage Método Royal and the copy rules (no AI/illustration wording, no
 * executed-work/client/proof claims, no fixed instalment terms).
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import sharp from "sharp";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const sha = (path) => createHash("sha256").update(readFileSync(new URL(path, root))).digest("hex");

// Source: royal-scroll-transformacao-imagens.zip
// sha256 36ec3105d50615ca4d1f977f36ec1f5056345d8bcaba83e1fa05b4bbede2b71a
const IMAGES = [
  ["royal-transformacao-01-escavacao.webp", "b26d0a3f41adebdc87bc35ca0a4489ed89f0735d940ccbfafcf72d3a9f3f00a9"],
  // Stage 02 is the zip file byte for byte (etapa-02-estrutura.webp).
  ["royal-transformacao-02-estrutura.webp", "f58c1e01e3a8795ecc6fc1a5716601b1f30a65f7b470f79f5d0fc8fd70cbc4d8"],
  ["royal-transformacao-03-impermeabilizacao.webp", "349e409fa3da4d939310e4036d82669c753f4bb72fbe773572991cf952736f58"],
  ["royal-transformacao-04-revestimento-borda.webp", "07ccc80705942d63ad64759509b38451b6ca5b94423b03f99c386991ef47bb60"],
  ["royal-transformacao-05-agua-ambiente-pronto.webp", "819f6632e635575b2a3d2ab2360771d19008304f27dbcb178d73049461b34f1e"],
];

const STAGES = ["Escavação", "Estrutura", "Impermeabilização", "Revestimento e borda", "Água e ambiente pronto"];
const METHOD = ["Entender", "Conceber", "Integrar", "Conduzir", "Executar", "Entregar"];
const BANNED = /ilustrativ|ilustraç|conceitua|intelig[eê]ncia artificial|\bIA\b|imagem gerada|\brenders?\b|obra executada|obras realizadas|nossos clientes|cliente real|prova de obra|\b(60|12)\s?x\b/i;

test("home keeps hero, then manifesto, then 'Role. A piscina nasce.', then Residencial (RS-02.4)", () => {
  const home = read("src/pages/index.astro");
  const hero = home.indexOf('class="cinematic-hero"');
  const manifesto = home.indexOf("<HomeManifesto />");
  const nasce = home.indexOf("<PiscinaNasce />");
  const residencial = home.indexOf("<HomeResidencial />");
  assert.ok(hero > -1 && manifesto > hero && nasce > manifesto && residencial > nasce, JSON.stringify({ hero, manifesto, nasce, residencial }));
  assert.match(home, /Água como parte da arquitetura\./);
});

test("manifesto is the Muse reference text, static in the markup", () => {
  const src = read("src/components/site/HomeManifesto.astro");
  const text = src.match(/<p data-manifesto-text[^>]*>([\s\S]*?)<\/p>/)[1].replace(/<[^>]+>/g, "");
  assert.equal(text, "A piscina certa não é colocada no terreno. Ela nasce do projeto — da luz, da circulação e do modo de viver — e é executada com a engenharia que a água exige.");
  assert.match(src, /prefers-reduced-motion: reduce/);
  // RS-02.4: light and compact, no word-by-word scrub script.
  assert.doesNotMatch(src, /<script|is-scrub/);
});

test("section has the title, five stages in order and one rail link per stage", () => {
  const src = read("src/components/site/PiscinaNasce.astro");
  assert.match(src, /Role\. A piscina nasce\./);
  const titles = [...src.matchAll(/titulo: "([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(titles, STAGES);
  for (const frase of [...src.matchAll(/frase: "([^"]+)"/g)].map((m) => m[1])) assert.ok(frase.length <= 90, frase);
  assert.match(src, /aria-current=\{i === 0 \? "step" : undefined\}/);
  assert.match(src, /aria-label="Etapas da piscina"/);
  // Stage 02: concrete walls, starter bars at the top and pipes only in the external trench.
  assert.match(src, /Paredes em concreto armado, esperas no topo e tubulação em vala externa\./);
  // RS-02.2: the visible copy never implies a real camera record of an executed work.
  const visible = src.split("---")[2].split("<script")[0].replace(/<[^>]+>/g, " ");
  assert.doesNotMatch(visible, /câmera/i);
  assert.match(src, /Cinco etapas de uma piscina, vistas do mesmo ponto: o que cada fase resolve antes da seguinte\./);
});

test("images are the pinned 1599×879 masters, all from the same frame", async () => {
  const src = read("src/components/site/PiscinaNasce.astro");
  for (const [file, digest] of IMAGES) {
    const path = `src/assets/transformacao/${file}`;
    assert.equal(sha(path), digest, file);
    const meta = await sharp(new URL(path, root).pathname).metadata();
    assert.deepEqual([meta.width, meta.height, meta.format], [1599, 879, "webp"], file);
    assert.equal(meta.exif ?? null, null, `${file} has no EXIF`);
    assert.ok(src.includes(`../../assets/transformacao/${file}`), `${file} imported`);
  }
  assert.match(src, /aspect-ratio: 1599 \/ 879/);
  assert.match(src, /getImage\(\{ src: e\.imagem, widths: \[640, 800, 1024, 1440\], quality: 68 \}\)/);
  // Desktop CLS: the section's images must not compete with the display font of the hero.
  // Preload only from 48rem: on mobile it delayed LCP (1.2 → 2.0 s) and mobile had no CLS.
  assert.match(src, /fetchpriority="low"/);
  assert.match(read("src/pages/index.astro"), /<link slot="head" rel="preload" href="\/brand\/fonts\/cormorant-garamond\/CormorantGaramond-Medium\.woff2" as="font" type="font\/woff2" crossorigin media="\(min-width: 48rem\)" \/>/);
});

test("RS-02.3: the five images stay out of the initial load, with the same variants and a no-JS fallback", () => {
  const src = read("src/components/site/PiscinaNasce.astro");
  const markup = src.split("---")[2].split("<script")[0];
  // Deferred <img>: empty 1×1 GIF + real URLs in data attributes, intrinsic 1599×879 reserved.
  assert.match(markup, /<img src=\{vazio\} data-nasce-src=\{imagens\[i\]\.src\} data-nasce-srcset=\{imagens\[i\]\.srcSet\.attribute\} sizes=\{sizes\} alt=\{e\.alt\} width="1599" height="879"[^>]*data-nasce-deferred \/>/);
  assert.doesNotMatch(markup, /<Image\b/);
  // No JS: the real image, lazy, inside <noscript>; the empty placeholder is hidden.
  assert.match(markup, /<noscript><img src=\{imagens\[i\]\.src\} srcset=\{imagens\[i\]\.srcSet\.attribute\} sizes=\{sizes\} alt=\{e\.alt\} width="1599" height="879" loading="lazy"/);
  assert.match(src, /\.nasce:not\(\.nasce-js\) \.nasce-media :global\(img\[data-nasce-deferred\]\) \{ display: none; \}/);
  // JS: applied on the first scroll or when the section really enters the viewport (no margin).
  const inline = src.slice(src.indexOf("<script is:inline>"), src.indexOf("</script>"));
  assert.match(inline, /classList\.add\("nasce-js"\)/);
  assert.match(inline, /window\.addEventListener\("scroll", load, \{ passive: true \}\)/);
  assert.match(inline, /rootMargin: "0px"/);
  assert.match(inline, /imgs\[k\]\.srcset = imgs\[k\]\.getAttribute\("data-nasce-srcset"\)/);
  assert.match(inline, /imgs\[k\]\.src = imgs\[k\]\.getAttribute\("data-nasce-src"\)/);
  // Reduced motion does not block loading: the loader runs before/independently of is-scrolly.
  assert.ok(inline.indexOf("nasce-js") < inline.indexOf("prefers-reduced-motion"));
});

test("RS-02.3: the 12 LPs reserve the header signature box; LPs and site use metric-matched font fallbacks", () => {
  const header = read("src/components/LPHeader.astro");
  // viewBox 6339.338 × 1381.250 of royal-splash-signature-h1-gold.svg
  assert.match(header, /class="lp-brand-signature" width="6339" height="1381" \/>/);
  assert.match(read("public/brand/identity/signatures/royal-splash-signature-h1-gold.svg"), /viewBox="0 0 6339\.338 1381\.25/);
  assert.match(read("src/layouts/LandingLayout.astro"), /import "\.\.\/styles\/brand-font-fallback\.css";/);
  assert.match(read("src/layouts/SiteLayout.astro"), /import "\.\.\/styles\/site-system\.css";\nimport "\.\.\/styles\/brand-font-fallback\.css";/);
  const css = read("src/styles/brand-font-fallback.css");
  assert.match(css, /font-family: "Royal Display Fallback";[\s\S]*size-adjust: 96%;\s*ascent-override: 96\.25%;\s*descent-override: 29\.9%;/);
  assert.match(css, /font-family: "Royal Text Fallback";[\s\S]*size-adjust: 99\.5%;\s*ascent-override: 100\.5%;\s*descent-override: 30\.45%;/);
  assert.match(css, /html body:is\(\[data-template-family="site"\], \[data-template-family="landing"\]\)\[data-site-visual="brand"\] \{\s*--site-font-display: "Cormorant Garamond", "Royal Display Fallback"/);
  assert.doesNotMatch(css, /url\(/, "fallback faces are local only: nothing downloaded");
  // Brand faces untouched.
  assert.doesNotMatch(read("src/styles/brand-foundation.css"), /Royal (Display|Text) Fallback|local\(/);
});

test("without JS or with reduced motion the section is a static list", () => {
  const src = read("src/components/site/PiscinaNasce.astro");
  const markup = src.split("---")[2].split("<script")[0];
  assert.doesNotMatch(markup, /is-scrolly/);
  assert.match(src, /<script is:inline>[\s\S]*prefers-reduced-motion: reduce[\s\S]*classList\.add\("is-scrolly"\)/);
  assert.match(src, /reduce\.addEventListener\("change", apply\)/);
  // Every scroll-mode rule is scoped to .is-scrolly.
  const css = src.slice(src.indexOf("<style>"));
  for (const m of css.matchAll(/position: sticky|grid-area: 1 \/ 1|var\(--steps\) \* \d+svh/g)) {
    const open = css.lastIndexOf("{", m.index);
    const selector = css.slice(css.lastIndexOf("}", open) + 1, open).trim();
    assert.match(selector, /\.is-scrolly/, `unscoped scroll rule: ${selector} { ${m[0]} }`);
  }
  assert.match(src, /\.nasce\.is-scrolly \.nasce-sticky \{\s*position: sticky;/);
  assert.match(src, /@media \(prefers-reduced-motion: reduce\)[\s\S]*animation: none !important/);
});

test("water ripple exists only on stage 05 and only inside the pool outline", () => {
  const src = read("src/components/site/PiscinaNasce.astro");
  assert.equal((src.match(/data-nasce-wave/g) || []).length, 1);
  assert.match(src, /\{i === last && <span class="nasce-wave"/);
  assert.match(src, /clip-path: polygon\(20\.01% 61\.77%/);
  assert.match(src, /\.nasce\.is-scrolly\[data-in-view\] \.nasce-step\[data-active\] \.nasce-wave \{/);
});

test("Método Royal has the six official stages on the home and on /metodo-royal", () => {
  // RS-02.4: the home's method lives in HomeMetodo (horizontal, connected).
  const home = read("src/components/site/HomeMetodo.astro");
  const homeSteps = [...home.match(/const steps=\[(.*?)\] as const;/)[1].matchAll(/\["([^"]+)","/g)].map((m) => m[1]);
  assert.deepEqual(homeSteps, METHOD);
  const method = read("src/pages/metodo-royal.astro");
  assert.deepEqual([...method.matchAll(/phase: "([^"]+)"/g)].map((m) => m[1]), METHOD);
  assert.match(method, /Entender → Conceber → Integrar → Conduzir → Executar → Entregar/);
  assert.match(method, /Seis etapas legíveis/);
  assert.doesNotMatch(method, /Entendimento → Escopo → Obra → Entrega|Quatro fases/);
  // Brand Book V1 phrases.
  for (const phrase of ["Entender antes de propor", "Integrar antes de fragmentar", "Conduzir com clareza", "Executar com responsabilidade", "Entregar o que foi prometido"]) {
    assert.ok(method.includes(phrase), phrase);
  }
});

test("/servicos follows the same six official stages, without the old four phases or the transformation images", () => {
  const src = read("src/components/site/SegmentContextPage.astro");
  const block = src.match(/const method:[\s\S]*?\n\];/)[0];
  assert.deepEqual([...block.matchAll(/\["0\d", "([^"]+)"/g)].map((m) => m[1]), METHOD);
  for (const phrase of ["Entender antes de propor", "Conceber uma solução para cada contexto", "Integrar antes de fragmentar", "Conduzir com clareza", "Executar com responsabilidade", "Entregar o que foi prometido"]) {
    assert.ok(block.includes(phrase), phrase);
  }
  assert.match(src, /<p class="experience-kicker">Método Royal<\/p><h2 id="residential-method">Seis etapas, do entendimento à entrega<\/h2>/);
  assert.match(src, /Entender → Conceber → Integrar → Conduzir → Executar → Entregar/);
  assert.match(src, /href="\/metodo-royal">Conhecer o método</);
  assert.doesNotMatch(src, /"Escopo e proposta"|"Obra"|Do entendimento à entrega<\/h2>/);
  assert.doesNotMatch(src, /transformacao/);
  // RS-02.14-C3: every stage has its image, Integrar and Conduzir included; text-only rows still leave the zigzag.
  assert.doesNotMatch(block, /, null, ""\]/);
  assert.match(block, /"Integrar", .*residentialIntegration, "Técnico instala a bomba com pré-filtro/);
  assert.match(block, /"Conduzir", .*residentialConduction, "Coordenador confere o projeto com um colega/);
  assert.match(src, /\.segment-process li\.segment-process__text-only>div\{grid-column:1\}/);
  // Same Conceber phrase on the home and on /metodo-royal.
  assert.match(read("src/components/site/HomeMetodo.astro"), /\["Conceber","uma solução para cada contexto\."\]/);
  assert.match(read("src/pages/metodo-royal.astro"), /heading: "Conceber uma solução para cada contexto"/);
});

test("/sobre keeps three practice principles and points to the six-stage method", () => {
  const src = read("src/pages/sobre.astro");
  assert.deepEqual([...src.matchAll(/\["0\d", "([^"]+)"/g)].map((m) => m[1]), ["Projeto", "Execução", "Relacionamento"]);
  assert.match(src, /São princípios da prática; o percurso de cada projeto segue as seis etapas do Método Royal\./);
});

test("new copy has no AI/illustration wording, proof claims or fixed instalment terms", () => {
  for (const path of ["src/components/site/PiscinaNasce.astro", "src/components/site/HomeManifesto.astro", "src/pages/metodo-royal.astro", "src/components/site/SegmentContextPage.astro", "src/pages/sobre.astro"]) {
    const text = read(path).replace(/\/\*\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    assert.doesNotMatch(text, BANNED, path);
  }
});

test("the five images are in the internal provenance register, never as proof", () => {
  const json = JSON.parse(read("docs/image-provenance-p0.json"));
  const md = read("docs/image-provenance-p0.md");
  for (const [file, digest] of IMAGES) {
    const entry = json.find((e) => e.file === `src/assets/transformacao/${file}`);
    assert.ok(entry, `${file} registered`);
    assert.equal(entry.sha256, digest);
    assert.equal(entry.authorizedProof, false);
    assert.ok(md.includes(digest), `${file} in md register`);
  }
});
