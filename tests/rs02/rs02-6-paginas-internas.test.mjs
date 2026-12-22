// RS-02.6 — páginas internas na identidade híbrida da home e "Outros serviços relacionados"
// no briefing guiado. Contratos de fonte (Node); o comportamento no navegador é verificado
// pelas ferramentas da ordem (rs026-verifica.mjs) e pelos specs existentes.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const FORM = "src/components/site/ProjectStartForm.astro";
const PAGES = {
  "/servicos e /corporativo": "src/components/site/SegmentContextPage.astro",
  "/metodo-royal": "src/pages/metodo-royal.astro",
  "/sobre": "src/pages/sobre.astro",
  "/inicie-seu-projeto": "src/pages/inicie-seu-projeto.astro",
  "/contato": "src/pages/contato.astro",
};

test("every internal page has its own hero on the shared internal-page layer, with light motion", () => {
  const heroes = new Set();
  for (const [route, file] of Object.entries(PAGES)) {
    const src = read(file);
    assert.match(src, /import "\.\.\/(\.\.\/)?styles\/paginas-internas\.css";/, route);
    assert.match(src, /<PaginaInternaMotion \/>/, route);
    const hero = src.match(/class(:list=\{\["|=")experience-entry ip-hero[^>]*?(ip-hero--[a-z]+)/);
    assert.ok(hero, `${route}: hero`);
    heroes.add(`${file}:${hero[2]}`);
  }
  // Residencial (split) e Corporativo (cover) têm heros distintos no mesmo componente.
  const segment = read(PAGES["/servicos e /corporativo"]);
  assert.match(segment, /residential \? "ip-hero--split" : "ip-hero--cover"/);
  assert.match(read(PAGES["/metodo-royal"]), /ip-hero--rule/);
  assert.match(read(PAGES["/sobre"]), /ip-hero--paper/);
  assert.ok(heroes.size >= 5);
});

test("internal pages trade symmetric card grids for numbered indexes, selectors and mosaics", () => {
  const segment = read(PAGES["/servicos e /corporativo"]);
  assert.match(segment, /<ol class="experience-grid ip-index">/);
  assert.match(segment, /name="seg-momento"/);
  assert.match(segment, /\.seg-start:has\(#seg-m-1:checked\) \[data-panel="1"\]/);
  assert.match(segment, /class="segment-evidence seg-mosaic"/);
  assert.match(read(PAGES["/sobre"]), /<ol class="experience-grid ip-index about-practice-grid">/);
  const metodo = read(PAGES["/metodo-royal"]);
  assert.match(metodo, /<ol class="ip-rule">/);
  assert.match(metodo, /data-method-spy/);
  assert.match(metodo, /id=\{`etapa-\$\{number\}`\}/);
  assert.match(read(PAGES["/contato"]), /class:list=\{\[i === 0 && "contact-feature"\]\}/);
  assert.match(read(PAGES["/inicie-seu-projeto"]), /<ProjectStartForm \/>[\s\S]*class="start-after"/);
});

test("motion never animates opacity, respects reduced motion and leaves content visible without JS", () => {
  const css = read("src/styles/paginas-internas.css");
  const motion = read("src/components/site/PaginaInternaMotion.astro");
  assert.doesNotMatch(css, /\.ip-motion[^{]*\{[^}]*opacity/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(motion, /prefers-reduced-motion: reduce/);
  assert.match(motion, /document\.documentElement\.classList\.add\("ip-motion"\)/);
  // Sem a classe ip-motion (sem JS), nenhuma regra esconde ou desloca o conteúdo.
  assert.doesNotMatch(css, /^\[data-ip-reveal\]/m);
  assert.doesNotMatch(motion, /from "gsap"/);
});

test("pages keep routes, SEO, contacts and conversion analytics", () => {
  const segment = read(PAGES["/servicos e /corporativo"]);
  assert.match(segment, /title=\{`\$\{label\} — Royal Splash`\} robots="noindex, nofollow"/);
  assert.match(segment, /data-analytics-component=\{`\$\{context\}_whatsapp`\} data-analytics-subject="project_start" data-analytics-channel="whatsapp"/);
  assert.match(read("src/pages/servicos.astro"), /context="residencial"/);
  assert.match(read("src/pages/corporativo.astro"), /context="corporativo_institucional"/);
  const contato = read(PAGES["/contato"]);
  for (const href of ["https://wa.me/5521982590643", "tel:+5521982590643", "mailto:contato@royalsplash.com.br", "https://instagram.com/royalsplashoficial"]) assert.ok(contato.includes(href), href);
  assert.equal(contato.split("data-analytics-component={`contact_${").length - 1, 1);
  assert.match(contato, /<h2 id="channels-heading">Canais diretos<\/h2>\{channels\.map/);
  assert.equal(contato.split('href="/inicie-seu-projeto"').length - 1, 1);
  assert.match(contato, /title="Contato — Royal Splash" robots="noindex, nofollow"/);
  assert.match(read(PAGES["/metodo-royal"]), /title="Método Royal — Royal Splash" robots="noindex, nofollow"/);
  assert.match(read(PAGES["/sobre"]), /title="A Royal — Royal Splash" robots="noindex, nofollow"/);
  assert.match(read(PAGES["/inicie-seu-projeto"]), /title="Inicie seu projeto — Royal Splash" robots="noindex, nofollow"/);
});

test("briefing: 'Outros serviços relacionados' with service sub-choice and free description", () => {
  const src = read(FORM);
  assert.match(src, /\{ value: "outros", label: "Outros serviços relacionados", hint: "[^"]+", tipo: "residencial" \}/);
  for (const [value, label] of [["sauna", "Sauna"], ["spa", "Spa \\/ hidromassagem"], ["outro", "Outro serviço"]]) {
    assert.match(src, new RegExp(`\\{ value: "${value}", label: "${label}" \\}`));
  }
  assert.match(src, /<input type="radio" name="servico" value=\{sv\.value\} data-label=\{sv\.label\} \/>/);
  assert.match(src, /<input id="project-service-detail" name="servico_descricao" type="text" maxlength="120"/);
  assert.match(src, /\.pb-step:has\(input\[name="objetivo"\]\[value="outros"\]:checked\) \.pb-sub\{display:grid\}/);
  // Escolher "Outros" não avança sozinho; serviço obrigatório; descrição obrigatória só para "Outro serviço".
  assert.match(src, /value === "outros"\) \{\n\s+window\.setTimeout\(\(\) => firstChoice\("servico"\)/);
  assert.match(src, /if \(!servico\) return \{ message: "Escolha o serviço para continuar/);
  assert.match(src, /servico\.value === "outro" && fields\.servico_descricao\.value\.trim\(\)\.length < 3/);
  assert.match(src, /show\(presetInput\.value === "outros" \? 1 : 2, false\)/);
});

test("briefing sends objective, service and timeline in projectNeed; analytics never sees the description", () => {
  const src = read(FORM);
  const order = ["projectNeedParts.push(`Objetivo: ${objetivo}`)", "projectNeedParts.push(`Serviço: ${servico}`)", "projectNeedParts.push(`Prazo: ${prazo}`)"].map((x) => src.indexOf(x));
  assert.ok(order.every((i) => i > 0) && order[0] < order[1] && order[1] < order[2], "Objetivo → Serviço → Prazo");
  assert.match(src, /const servico = outros\(\) \? \[checked\("servico"\)\?\.dataset\.label \?\? "", servicoDescricao\]\.filter\(Boolean\)\.join\(" — "\) : "";/);
  const calls = [...src.matchAll(/track\(([^;\n]+)\);/g)].map((m) => m[0]).join("\n");
  assert.doesNotMatch(calls, /servico_descricao|servicoDescricao|fields\.(nome|questao|cidade|email|telefone)\.value/);
  // Fluxo autorizado inalterado.
  assert.equal(src.split('fetch("/api/site-lead"').length - 1, 1);
  assert.match(src, /composedSubmission\.fingerprint !== fingerprint/);
  assert.match(src, /collectConsentedAttribution\(window, now\)/);
  assert.match(src, /typeof caseId !== "string"/);
  assert.match(read("src/utils/whatsapp-composer.ts"), /if \(servico\) lines\.push\(`Serviço: \$\{servico\}`\);/);
  // Home e Contato oferecem a mesma quinta escolha.
  assert.match(read("src/pages/index.astro"), /\["outros","Outros serviços relacionados","[^"]+"\]\] as const;/);
  assert.match(read(PAGES["/contato"]), /"outros serviços relacionados"\];/);
});

test("waterproofing image replacement is deferred and registered, not done", () => {
  const json = JSON.parse(read("docs/image-provenance-p0.json"));
  for (const file of ["src/assets/transformacao/royal-transformacao-03-impermeabilizacao.webp", "src/assets/processo-impermeabilizacao.jpg"]) {
    const entry = json.find((x) => x.file === file);
    assert.ok(entry, file);
    assert.match(entry.note, /RS-02\.6: pendência registrada/);
    assert.ok(entry.usedIn.length > 0, `${file} still in use`);
  }
  assert.match(read("docs/image-provenance-p0.md"), /## RS-02\.6 — pendência registrada/);
  assert.match(read("src/components/site/PiscinaNasce.astro"), /royal-transformacao-03-impermeabilizacao\.webp/);
});
