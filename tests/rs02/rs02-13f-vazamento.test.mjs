import assert from "node:assert/strict";
import test from "node:test";
import { fechamento, lerLp, perguntas, G1, G3, G4 } from "./editorial-13f.mjs";

const rj = lerLp("vazamento-rj");
const faqRj = perguntas(rj).slice(0, 5);

fechamento("vazamento", {
  h1: "Sua piscina está perdendo água?",
  apoio: "Nível baixando além da evaporação, conta de água subindo e a dúvida: é estrutura, revestimento ou tubulação?",
  apoioAnterior: "Investigação completa para encontrar o vazamento e resolver com segurança e sem quebra desnecessária.",
  gerais: [G1, G3, G4],
  soltos: ["A Royal testa por exclusão, setor por setor, para reduzir a intervenção ao trecho indicado pelos testes, e só então propõe o reparo."],
  itens: [
    ["Evaporação ou perda real", "O primeiro passo é separar a evaporação normal da perda de água. Quando aplicável, orientamos verificações preliminares."],
    ["Conferência da piscina", "Estrutura, revestimento, ralos, retornos, skimmer, iluminação e casa de máquinas."],
    ["Sinais do entorno", "Umidade, manchas, piso ou deck cedendo e áreas sempre molhadas."],
  ],
  faq: faqRj,
  mantidas: ["Quais são os sinais de que minha piscina pode ter um vazamento?", "A Royal Splash também faz o reparo?", "Como solicitar uma avaliação técnica?"],
});

test("RS-02.13-F vazamento: a triagem e as cinco perguntas são as já aprovadas na versão RJ", () => {
  assert.deepEqual(faqRj.map(([question]) => question), ["Como sei se é vazamento ou só evaporação?", "O diagnóstico encontra o ponto exato?", "Precisa esvaziar a piscina?", "Vai ser preciso quebrar o deck ou o revestimento?", "E se for na tubulação enterrada?"]);
  assert.ok(rj.includes("titulo: 'Evaporação ou perda real', texto: 'O primeiro passo é separar a evaporação normal da perda de água. Quando aplicável, orientamos verificações preliminares.'"));
});
