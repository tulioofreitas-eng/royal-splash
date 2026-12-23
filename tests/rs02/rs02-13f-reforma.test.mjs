import assert from "node:assert/strict";
import test from "node:test";
import { BRIEFINGS } from "../../src/components/lp/briefing-servicos.ts";
import { fechamento, G1, G2, G3, G4 } from "./editorial-13f.mjs";

fechamento("reforma", {
  h1: "Reforma de piscinas em cada detalhe",
  apoio: "Sua piscina renovada, com soluções para estrutura, revestimento e equipamentos conforme a necessidade.",
  apoioAnterior: "Novos revestimentos, iluminação, aquecimento e automação para renovar piscinas existentes.",
  gerais: [G1, G2, G3, G4],
  soltos: ["Revestimento soltando, rejunte manchado, borda trincada, equipamento antigo. A avaliação separa o que é aparência do que é causa."],
  itens: [
    ["Diagnóstico completo", "Avaliação de revestimento, estrutura, impermeabilização, hidráulica e casa de máquinas antes de propor qualquer intervenção."],
    ["Novo revestimento", "Remoção do material comprometido e aplicação de pastilha, porcelanato ou pedra, com impermeabilização refeita onde necessário."],
    ["Borda, deck e detalhes", "Troca ou recuperação de borda, deck, escada, iluminação e dispositivos."],
    ["Modernização de equipamentos", "Filtro, bomba e automação avaliados e atualizados quando fazem sentido técnico e econômico."],
  ],
  passos: { secao: "Como acontece", titulos: ["Diagnóstico na piscina", "Proposta por camadas", "Execução protegida", "Entrega orientada"] },
  faq: [
    ["Preciso trocar tudo ou dá para reformar por partes?", "Dá para reformar por camadas. O diagnóstico mostra o que é urgente, o que é desejável e o que pode esperar."],
    ["Reforma resolve vazamento também?", "Pode resolver, quando a origem é o revestimento ou a impermeabilização. Se for hidráulica, o reparo depende do diagnóstico e do escopo contratado."],
    ["Posso mudar o formato ou criar uma praia?", "Alterações de formato e profundidade podem ser executadas quando a avaliação técnica confirmar a viabilidade estrutural e as condições necessárias para a intervenção."],
    ["A piscina fica quanto tempo parada?", "O prazo depende da extensão da reforma e das condições identificadas. O cronograma previsto é apresentado com a proposta."],
  ],
  mantidas: ["Quais sinais indicam que uma piscina deve ser avaliada para reforma?", "É possível renovar o revestimento e o acabamento?", "A reforma pode incluir iluminação, aquecimento e automação?", "Como é definido o escopo da reforma?", "Como solicitar uma avaliação e orçamento?"],
  fora: ["estrutura e água novas", "Em muitos casos, sim"],
});

test("RS-02.13-F reforma: as duas opções novas entram só nesta LP; a versão RJ fica como estava", () => {
  const labels = (slug) => BRIEFINGS[slug].opcoes.map((o) => o.label);
  const novas = ["Alterar formato, profundidade ou criar praia, escada ou spa", "Corrigir problemas recorrentes"];
  assert.deepEqual(labels("reforma").filter((l) => !novas.includes(l)), labels("reforma-rj"));
  for (const label of novas) assert.ok(labels("reforma").includes(label) && !labels("reforma-rj").includes(label));
});
