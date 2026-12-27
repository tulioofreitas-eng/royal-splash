// RS-02.8-C — visual do HTML do Muse na LP Vazamento RJ (aprovado por Marco em 2026-12-22).
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { BRIEFINGS } from "../../src/components/lp/briefing-servicos.ts";

const root = new URL("../../", import.meta.url);
const read = (f) => readFileSync(new URL(f, root), "utf8");
const theme = read("src/styles/lp-escuro.css");
const page = read("src/pages/lp/vazamento-rj.astro");

test("RS-02.8-C/RS-02.10: só as LPs autorizadas ligam o tema escuro", () => {
  const lps = readdirSync(new URL("src/pages/lp/", root)).filter((f) => f.endsWith(".astro"));
  assert.equal(lps.length, 13);
  // RS-02.12: o tema e o briefing por cliques andam juntos; nenhuma LP fica com um só.
  const themed = lps.filter((f) => /lp-escuro/.test(read(`src/pages/lp/${f}`)));
  const allowed = ["vazamento-rj", "piscinas-rj", "reforma-rj", "fibra-rj", "piscinas", "corporativo", "lazer", "sauna", "reforma", "fibra", "vazamento", "reparo-subaquatico", "troca-subaquatica"];
  for (const f of themed) assert.ok(allowed.includes(f.slice(0, -".astro".length)), f);
  assert.deepEqual([...themed].sort(), Object.keys(BRIEFINGS).map((slug) => `${slug}.astro`).sort());
  const rules = theme.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@font-face \{[^}]*\}/g, "");
  for (const [, selector] of rules.matchAll(/(?:^|[{}])\s*([^{}@]+?)\s*\{/g)) assert.match(selector, /\.lp-escuro/, selector);
});

test("RS-02.8-C: cores da referência", () => {
  for (const [name, value] of Object.entries({ ink: "#0d1216", ink2: "#121a20", ink3: "#18222a", ouro: "#d9b746", papel: "#f2eee3", suave: "#a9b0b4", linha: "rgba(242, 238, 227, 0.13)", "linha-ouro": "rgba(217, 183, 70, 0.35)" })) {
    assert.ok(theme.includes(`--lpe-${name}: ${value};`), name);
  }
});

test("RS-02.8-C: itálico servido pelo site, com origem registrada", () => {
  const file = "src/assets/fonts/CormorantGaramond-MediumItalic-latin.woff2";
  const bytes = readFileSync(new URL(file, root));
  assert.equal(bytes.subarray(0, 4).toString("ascii"), "wOF2");
  assert.ok(bytes.length <= 25_000, `${bytes.length} bytes`);
  assert.ok(read("src/assets/fonts/PROVENIENCIA.md").includes(createHash("sha256").update(bytes).digest("hex")));
  assert.doesNotMatch(theme + page, /fonts\.(googleapis|gstatic)\.com/);
});

test("RS-02.8-C: rodapé com assinatura oficial, Política e sem promessa não validada", () => {
  const footer = read("src/components/lp/LPFooterEscuro.astro");
  assert.match(footer, /royal-splash-signature-h1-gold\.svg/);
  assert.match(footer, /href="\/politica-de-privacidade"/);
  assert.doesNotMatch(footer, /quem projeta|respondendo pela entrega/);
});

test("RS-02.8-C: hero com selo aprovado, itálico no lugar, um botão para o formulário e um para o WhatsApp", () => {
  const hero = page.slice(page.indexOf('<section class="vazamento-rj-hero'), page.indexOf('<section id="diagnostico"'));
  assert.match(hero, /<\/span> Todo o Estado do Rio de Janeiro<\/p>/);
  assert.match(hero, /<em>Rio de Janeiro<\/em>/);
  assert.deepEqual([...hero.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map((m) => [m[1], m[2]]),
    [["#avaliacao", "Solicitar diagnóstico"]]);
  // RS-02.12: "WhatsApp" abre a conversa pela janela do flutuante, nunca o briefing.
  assert.match(hero, /<button type="button" class="[^"]*\babrir-whatsapp-modal\b" data-service-intent="POOL_LEAK_DETECTION">WhatsApp<\/button>/);
});

test("RS-02.8-C: ordem das seções da referência", () => {
  const order = ['vazamento-rj-hero', 'id="diagnostico"', 'id="estrutura-tubulacao"', 'id="reparo"', 'vazamento-rj-galeria', 'id="pagamento"', 'vazamento-rj-faq', 'vazamento-rj-cta', 'id="avaliacao"']
    .map((mark) => page.indexOf(mark, page.indexOf("<LandingLayout")));
  assert.ok(order.every((at, i) => at > 0 && (i === 0 || at > order[i - 1])), order.join(","));
});

test("RS-02.8-C: garantias, pagamento e galeria só com o que foi aprovado", () => {
  for (const title of ["Coordenação do atendimento", "Garantia conforme o contrato", "Entrega orientada", "Valor da visita", "Proposta do reparo", "Condições na proposta"]) assert.ok(page.includes(`titulo: '${title}'`), title);
  assert.deepEqual([...page.matchAll(/legenda: '([^']+)'/g)].map((m) => m[1]), ["Escuta acústica", "Teste de pressão", "Inspeção localizada", "Reparo localizado"]);
  assert.doesNotMatch(page, /valor fechado|diagnóstico <em>em campo|obra (real|entregue|executada)/i);
});

test("RS-02.8-C: conteúdo visível por padrão; só o script esconde, e só com movimento permitido", () => {
  assert.doesNotMatch(page.slice(page.indexOf("<LandingLayout"), page.indexOf("</LandingLayout>")), /lpe-espera/);
  assert.match(page, /prefers-reduced-motion: no-preference[\s\S]*classList\.add\("lpe-espera"\)/);
});

test("RS-02.8-C: briefing só muda de aparência; borda dos campos reforçada", () => {
  const form = read("src/components/lp/BriefingGuiado.astro");
  assert.match(form, /border: 1px solid rgba\(242, 238, 227, 0\.42\)/);
  assert.equal((form.match(/<fieldset class="vz-step/g) ?? []).length, 3);
  assert.doesNotMatch(page + form, /nenhum contato se perde|só então o WhatsApp/);
});
