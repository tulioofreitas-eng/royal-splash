import assert from "node:assert/strict";
import test from "node:test";
import { perguntasDoHtml, royalFaqJson, royalSchemaJson } from "../../src/seo/royal-schema.ts";

const grafo = (path) => JSON.parse(royalSchemaJson(path))["@graph"];

test("SEO-FIX-01: a empresa leva os dados do Perfil do Google e os quatro perfis oficiais", () => {
  const [empresa] = grafo("/sobre");
  assert.deepEqual(empresa["@type"], ["Organization", "GeneralContractor"]);
  assert.equal(empresa.telephone, "+55 21 98259-0643");
  assert.match(empresa.address.streetAddress, /Visconde de Pirajá, 414, sala 718, Ipanema/);
  assert.equal(empresa.sameAs.length, 4);
  assert.equal(grafo("/sobre").length, 1);
});

test("SEO-FIX-01: serviços por rota e FAQPage só com pergunta visível", () => {
  assert.equal(grafo("/servicos").filter((n) => n["@type"] === "Service").length, 6);
  const html = '<details class="lpe-pergunta" x><summary x>D&#39;água &amp; obra?</summary><p x>Sim, <a href="/">aqui</a>.</p></details>'
    + '<details name="hn-capacidades"><summary>Piscinas</summary><p>não é FAQ</p></details>';
  assert.deepEqual(perguntasDoHtml(html), [["D'água & obra?", "Sim, aqui."]]);
  assert.equal(JSON.parse(royalFaqJson("/lp/reforma", html))["@graph"][0]["@type"], "FAQPage");
  assert.equal(royalFaqJson("/", "<p>sem perguntas</p>"), "");
  assert.doesNotMatch(royalFaqJson("/lp/reforma", '<details class="lpe-pergunta"><summary>a</summary><p>&lt;/script&gt;</p></details>'), /<\/script/);
});
