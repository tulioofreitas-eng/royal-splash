// RS-02.8 — piloto da LP Vazamento RJ (decisões de Marco, 2026-12-22).
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

const root = new URL("../../", import.meta.url);
const read = (f) => readFileSync(new URL(f, root), "utf8");
const page = read("src/pages/lp/vazamento-rj.astro");
const markup = page.slice(page.indexOf("<LandingLayout"), page.indexOf("</LandingLayout>"));

test("RS-02.8: H1, texto do hero e CTA aprovados", () => {
  assert.equal((markup.match(/<h1\b/g) ?? []).length, 1);
  const h1 = markup.match(/<h1[\s\S]*?<\/h1>/)[0].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  assert.equal(h1, "Vazamento em piscina no Rio de Janeiro: localizar antes de quebrar");
  assert.match(markup, /O nível baixa além da evaporação\? Testamos por exclusão, setor por setor, para reduzir a área de intervenção antes de propor o reparo\./);
  assert.equal((markup.match(/<a href="#avaliacao"[^>]*>Solicitar diagnóstico<\/a>/g) ?? []).length, 2);
  assert.match(markup, /Cada dia de vazamento é água — e dinheiro — indo embora\./);
});

test("RS-02.8: âncoras na ordem e no bloco prometido", () => {
  const blocks = [
    ["diagnostico", "O diagnóstico: testar antes de intervir"],
    ["estrutura-tubulacao", "Estrutura ou tubulação? Testes por setor"],
    ["reparo", "Reparo e reteste"],
    ["pagamento", "Condições de pagamento"],
    ["avaliacao", "Uma pergunta por vez"],
  ];
  let last = -1;
  for (const [id, title] of blocks) {
    const at = markup.indexOf(`<section id="${id}"`);
    assert.ok(at > last, `#${id} na ordem`);
    last = at;
    const section = markup.slice(at, markup.indexOf("</section>", at));
    assert.equal((section.match(/<TituloDourado texto="([^"]+)"/) ?? section.match(/<h2[^>]*>([^<]+)<\/h2>/))[1], title);
  }
  assert.match(markup.slice(markup.indexOf('<section id="pagamento"')), /\{pagamento\.map/);
  assert.match(page, /As formas e as condições de pagamento são apresentadas na proposta, depois da avaliação técnica\./);
});

test("RS-02.8: grades de quatro itens, quatro etapas e seis perguntas", () => {
  const count = (name, key) => (page.match(new RegExp(`const ${name} = \\[([\\s\\S]*?)\\n\\];`))[1].match(new RegExp(`${key}: '`, "g")) ?? []).length;
  assert.equal(count("diagnostico", "titulo"), 4);
  assert.equal(count("testes", "titulo"), 4);
  assert.equal(count("etapas", "titulo"), 4);
  assert.equal(count("perguntas", "pergunta"), 6);
});

test("RS-02.8: cobertura, garantia e promessas dentro do que foi confirmado", () => {
  assert.match(page, /Atendemos todo o Estado do Rio de Janeiro\./);
  assert.match(page, /description="[^"]*em todo o Estado do Rio de Janeiro/);
  assert.match(page, /Segue o contrato, o escopo contratado e a legislação aplicável, por escrito na proposta/);
  assert.match(page, /material compatível com a instalação existente, definido na proposta, fora da caixa da piscina/);
  assert.match(page, /bomba de teste hidrostático e manômetro, conforme a prática brasileira/);
  assert.match(page, /Na cidade do Rio de Janeiro, a visita geralmente não é cobrada\. Em outras localidades do Estado, pode haver cobrança, informada antes do agendamento\./);
  assert.match(page, /Quando aplicável, orientamos verificações preliminares/);
  for (const forbidden of [
    /Região Metropolitana|demais localidades/i,
    /\bPVC\b|\bPPR\b|Aquatherm/i,
    /\bNBR\b|\bABNT\b|\bnormas?\b/i,
    /teste do balde/i,
    /mesma equipe|mesmos profissionais/i,
    /em todos? (os )?atendimentos?/i,
    /ponto exato (do vazamento )?antes/i,
    /sem (nenhuma )?quebra|sem quebrar|sem abrir nada/i,
    /3 meses|6 meses/i,
    /nenhum contato se perde|seu lead|Você pesquisou|prévia/i,
    /garantia (total|vitalícia|de \d)/i,
  ]) assert.doesNotMatch(page, forbidden);
});

test("RS-02.8: fotos atuais da LP e foto de impermeabilização intocadas", () => {
  const hashes = {
    "processo-impermeabilizacao.jpg": "1b112269698cdb4b715b53460588896361adee7b5d89ab77eaad5133498e8388",
    "transformacao/royal-transformacao-03-impermeabilizacao.webp": "349e409fa3da4d939310e4036d82669c753f4bb72fbe773572991cf952736f58",
    "vazamento-hero-panoramico.png": "5e41816ca374b23c453b8f6ea278adc99b646f5c929b65fa7ec7504871930549",
    "vazamento-inspecao-localizada.png": "1bf547ef1dd48dc27fe04a85069d544a941f9f513cb83076347208a6658d694b",
    "vazamento-investigacao-original.png": "7bc0ffb6cba86aa48f9fa2d92047c9c8c041f7735faef7885629ec8fa27b61f7",
    "vazamento-reparo-localizado.png": "d2d782323edaa2263a9cfad6408872b29ea9b009608c9be8863793c48ad5b7c2",
    "vazamento-teste-pressao.png": "55d9021fd17eaa200f70e57398502d9b01ea74765132cf9372e37840c9ef900d",
  };
  for (const [file, hash] of Object.entries(hashes)) {
    assert.equal(createHash("sha256").update(readFileSync(new URL(`src/assets/${file}`, root))).digest("hex"), hash, file);
  }
  for (const file of Object.keys(hashes).filter((f) => f.startsWith("vazamento-"))) assert.ok(page.includes(file), file);
});

test("RS-02.8: hero do celular com CTA logo após o H1 e flutuante oculto com o aviso aberto", () => {
  const css = read("src/styles/lp-escuro.css");
  assert.match(css, /html\[data-consent-banner-open\] body\.lp-escuro \.lp-whatsapp-fab \{ display: none; \}/);
  const small = css.slice(css.indexOf("@media (max-width: 380px)"));
  assert.match(small, /\.lpe-hero__apoio \{ order: 1; \}/);
  assert.match(small, /\.lpe-hero h1 \{ font-size: 1\.6rem; \}/);
});

const form = read("src/components/lp/BriefingGuiado.astro");
const { BRIEFINGS } = await import("../../src/components/lp/briefing-servicos.ts");

test("RS-02.8: formulário nasce desativado, com aviso, POST e ativação só no fim do script", () => {
  assert.match(form, /<form [^>]*method="post" action="\/api\/site-lead"/);
  assert.match(form, /<fieldset [^>]*data-form-gate disabled>/);
  assert.match(form, /O formulário precisa de JavaScript\. Fale pelo telefone/);
  assert.ok(form.indexOf("gate.disabled = false") > form.lastIndexOf('addEventListener("click"'));
  // Um único formulário e um único destino.
  assert.equal((form.match(/<form\b/g) ?? []).length, 1);
  assert.equal((form.match(/fetch\("\/api\/site-lead"/g) ?? []).length, 1);
  assert.equal((form.match(/emitIntakeCreatedOnce\(submissionRef/g) ?? []).length, 1);
});

test("RS-02.8: Revisar dados só em 400 sem tentativa anterior incerta", () => {
  assert.match(form, /reviewBtn\.hidden = !rejected \|\| outcomeUncertain/);
  assert.equal((form.match(/showError\([^)]*, true\)/g) ?? []).length, 1);
  assert.match(form, /response\.status === 400\) \{\s*showError\("Dados inválidos\. Revise o formulário\.", true\)/);
});

test("RS-02.8: três passos no mesmo formulário, sinal no texto da necessidade e nenhum evento novo", () => {
  assert.deepEqual([...form.matchAll(/data-step="(\d)"/g)].map((m) => m[1]), ["1", "2", "3"]);
  assert.match(form, /`\$\{servico\.rotulo\}: \$\{chosen\(servico\.campo\)/);
  assert.equal(BRIEFINGS["vazamento-rj"].rotulo, "Sinal observado");
  assert.equal(BRIEFINGS["vazamento-rj"].campo, "sinal");
  // O contrato com o Atlas não ganha campo: o sinal não vai como chave própria.
  const payload = form.slice(form.indexOf("submissionRef,"), form.indexOf('fetch("/api/site-lead"'));
  assert.doesNotMatch(payload, /^\s*(sinal|signal|symptom)\b/m);
  assert.doesNotMatch(form, /dataLayer|track\(|lp_whatsapp|site_brief/);
  assert.match(form, /accept="\.pdf,\.jpg,\.jpeg,\.png,\.webp"/);
  assert.doesNotMatch(form.match(/<input id=\{`\$\{id\}-consentimento`\}[^>]*>/)[0], /\bchecked\b/);
});
