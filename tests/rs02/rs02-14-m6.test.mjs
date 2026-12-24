import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
const D60 = "Financiamento em até 60x, sujeito à análise e aprovação de crédito e às condições efetivamente oferecidas na proposta.";
const D12 = "Pagamento no cartão em até 12x, conforme as condições da operadora e da proposta.";
const WHERE = { "piscinas-rj": D60, "reforma-rj": D60, "fibra-rj": D12, "vazamento-rj": D12 };
const LPS = readdirSync(new URL("../../src/pages/lp/", import.meta.url)).map((f) => f.replace(".astro", ""));

test("RS-02.14-M6: o número de parcelas só aparece nas LPs RJ, uma vez, com a condição na mesma frase", () => {
  assert.equal(LPS.length, 12);
  for (const lp of LPS) {
    const source = read(`src/pages/lp/${lp}.astro`);
    const numbers = source.match(/\b\d+\s?(?:x|vezes|parcelas|meses)\b(?=[\s,.;])/gi) ?? [];
    assert.deepEqual(numbers, WHERE[lp] ? [WHERE[lp] === D60 ? "60x" : "12x"] : [], lp);
    if (WHERE[lp]) assert.equal(source.split(WHERE[lp]).length, 2, lp);
  }
});

test("RS-02.14-M6: nada sem comprovação sobre crédito, e nada que contradiga o número", () => {
  for (const lp of LPS) {
    const source = read(`src/pages/lp/${lp}.astro`);
    assert.doesNotMatch(source, /sem juros|juros|taxa de|boleto|parceiros? financeiros?|banco |financeira|crédito aprovado|aprovação garantida|diretamente pela Royal/i, lp);
    if (WHERE[lp]) assert.doesNotMatch(source, /só são informados na proposta/, lp);
  }
});

test("RS-02.14: na Home, a linha do tempo fica em uma coluna em celulares estreitos", () => {
  assert.match(read("src/components/site/HomeCorporativo.astro"), /@media \(max-width: 23\.4rem\) \{\s*\.hn-tl \{ grid-template-columns: minmax\(0, 1fr\); \}/);
});
