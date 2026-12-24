// RS-02.13-F — confere, em cada LP do lote 3, os textos aprovados por Marco na ordem de fechamento.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

export const G1 = "Você sabe o que a Royal faz, o que é avaliado no local e o que só é definido depois do diagnóstico.";
export const G2 = "Acompanhamento pelo mesmo responsável técnico do projeto à entrega, observadas as atribuições profissionais e o escopo contratado.";
export const G3 = "Você recebe o que está incluído, o que depende de diagnóstico e o investimento, antes de decidir.";
export const G4 = "Não anunciamos prazos, garantias absolutas ou parcelamentos que não estejam validados para o seu caso concreto.";

export const lerLp = (slug) => readFileSync(new URL(`../../src/pages/lp/${slug}.astro`, import.meta.url), "utf8");
export const perguntas = (page) => [...page.matchAll(/\{ pergunta: '([^']+)', resposta: '([^']+)' \}/g)].map((m) => [m[1], m[2]]);

export function fechamento(slug, { h1, apoio, apoioAnterior, gerais, itens, passos, soltos = [], faq, mantidas, fora = [] }) {
  const page = lerLp(slug);
  const section = (title) => page.slice(page.indexOf(`texto="${title}"`)).split("</section>")[0];

  test(`RS-02.13-F ${slug}: título mantido, apoio aprovado e apoio anterior abrindo os serviços`, () => {
    assert.equal(page.match(/<h1>(.*?)<\/h1>/)[1].replace(/<\/?em>/g, ""), h1);
    assert.equal(page.match(/lpe-hero__apoio">([^<]+)</)[1], apoio);
    assert.ok(section("Nossos Serviços").includes(`<p class="lpe-apoio">${apoioAnterior}</p>`));
  });

  test(`RS-02.13-F ${slug}: cada texto aprovado aparece uma vez, no lugar certo`, () => {
    assert.ok(section("O que está incluído").includes(`<p class="lpe-apoio">${G1}</p>`));
    assert.deepEqual([...section("O que está incluído").matchAll(/<h3>([^<]+)<\/h3>\s*<p>([^<]+)<\/p>/g)].map((m) => [m[1], m[2]]), itens);
    if (passos) assert.deepEqual([...section(passos.secao).split("lpe-etapas")[1].split("</ol>")[0].matchAll(/<h3>([^<]+)<\/h3>/g)].map((m) => m[1]), passos.titulos);
    for (const text of [...gerais, ...soltos]) assert.equal(page.split(text).length, 2, text);
    for (const text of [G1, G2, G3, G4].filter((g) => !gerais.includes(g))) assert.ok(!page.includes(text), text);
  });

  test(`RS-02.13-F ${slug}: perguntas aprovadas primeiro, as que ficaram depois, nenhuma repetida`, () => {
    const pairs = perguntas(page);
    assert.deepEqual(pairs.slice(0, faq.length), faq);
    assert.deepEqual(pairs.slice(faq.length).map(([question]) => question), mantidas);
  });

  test(`RS-02.13-F ${slug}: o que a ordem rejeitou não entrou`, () => {
    for (const text of ["Você pesquisou", "esta página é só sobre isso", "Região Metropolitana", "teste do balde", "Qual é a garantia", ...fora]) assert.ok(!page.includes(text), text);
  });
}
