// RS-02.12-F — confere, em cada LP do lote 2, os textos aprovados na conciliação de 2026-12-22.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { BRIEFINGS } from "../../src/components/lp/briefing-servicos.ts";

const COMMON = [
  "Você sabe o que a Royal faz, o que é avaliado no local e o que só é definido depois do diagnóstico.",
  "Acompanhamento pelo mesmo responsável técnico do projeto à entrega, observadas as atribuições profissionais e o escopo contratado.",
  "Você recebe o que está incluído, o que depende de diagnóstico e o investimento, antes de decidir.",
  "Não anunciamos prazos, garantias absolutas ou parcelamentos que não estejam validados para o seu caso concreto.",
  "Um recorte do Método Royal (Entender, Conceber, Integrar, Conduzir, Executar, Entregar) aplicado a este serviço.",
];

export function editorial(slug, { h1, apoio, itens, passos, faq, mantidas, opcoes }) {
  const page = readFileSync(new URL(`../../src/pages/lp/${slug}.astro`, import.meta.url), "utf8");
  const section = (title) => page.slice(page.indexOf(`texto="${title}"`)).split("</section>")[0];
  const titles = (html) => [...html.matchAll(/<h3>([^<]+)<\/h3>/g)].map((m) => m[1]);

  test(`RS-02.12-F ${slug}: título, apoio, itens e etapas aprovados`, () => {
    assert.equal(page.match(/<h1>(.*?)<\/h1>/)[1].replace(/<\/?em>/g, ""), h1);
    assert.equal(page.match(/lpe-hero__apoio">([^<]+)</)[1], apoio);
    assert.deepEqual(titles(section("O que está incluído")), itens);
    assert.deepEqual(titles(section("Como acontece")), passos);
    for (const text of COMMON) assert.equal(page.split(text).length, 2, text);
  });

  test(`RS-02.12-F ${slug}: perguntas aprovadas primeiro, as que ficaram depois, nenhuma repetida`, () => {
    const pairs = [...page.matchAll(/\{ pergunta: '([^']+)', resposta: '([^']+)' \}/g)].map((m) => [m[1], m[2]]);
    assert.deepEqual(pairs.slice(0, 4), faq);
    assert.deepEqual(pairs.slice(4).map(([question]) => question), mantidas);
  });

  test(`RS-02.12-F ${slug}: ressalvas de escopo e avaliação`, () => {
    for (const [sentence] of page.matchAll(/[^.>']*\bgás\b[^.<']*\./g)) assert.match(sentence, /conforme o escopo contratado/);
    assert.doesNotMatch(page, /certifica|conformidade total|sem interdição|\b(?:capa|cerca)s?\b/i);
    assert.deepEqual(BRIEFINGS[slug].opcoes.map((o) => o.value), opcoes);
  });
}
