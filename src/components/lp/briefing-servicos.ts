/**
 * O que muda no briefing guiado de uma LP para outra (RS-02.11). Marcação, envio e
 * aparência ficam em BriefingGuiado.astro.
 */
export interface BriefingServico {
  /** Prefixo dos ids e do atributo data-<id>-intake-form. */
  id: string;
  /** Nome do campo do passo 01 no formulário. Não vira chave no contrato com o Atlas. */
  campo: string;
  /** "<rotulo>: <opção escolhida>" abre o texto da necessidade (projectNeed). */
  rotulo: string;
  pergunta: string;
  opcoes: readonly { value: string; label: string }[];
  /** RS-02.13-F: pergunta obrigatória do passo 03 quando a LP atende casa e empresa. A
      resposta é o contexto do pedido no Atlas; sem resposta não há envio. */
  local?: {
    pergunta: string;
    opcoes: readonly { value: "residencial" | "corporativo_institucional"; label: string }[];
  };
  cidadeAjuda: string;
  detalheAjuda: string;
  detalheMax: number;
  serviceIntent: string;
  experimentId: string;
  /** O pedido por extenso ("avaliação para …"). */
  assunto: string;
  /** Vazamento e Fibra também mandam o prazo por extenso em `message`. */
  prazoNaMensagem: boolean;
  /** Contexto do pedido no Atlas. Sem ele, residencial. */
  contexto?: "corporativo_institucional";
  /** ROYAL-LP-01: só quando a LP tem perguntas e prazos próprios. O valor do prazo é o do
      Atlas; o rótulo escolhido vai por extenso no texto da necessidade. */
  prazos?: readonly { value: "urgente" | "proximos_meses" | "aberto"; label: string }[];
  perguntaPrazo?: string;
  perguntaContato?: string;
  /** Nome da LP nas mensagens do WhatsApp: "Vim pela página de <pagina> da Royal Splash". */
  pagina: string;
}

/** A chave é o slug da LP: dá o pageRef (/lp/<slug>) e a referência (RS-<slug>-…). */
export const BRIEFINGS = {
  "corporativo": {
    id: "corporativo",
    pagina: "Piscinas para Condomínios e Empresas",
    campo: "tipo",
    rotulo: "Necessidade da empresa",
    pergunta: "O que a sua empresa precisa?",
    opcoes: [
      { value: "piscina_complexo", label: "Piscina ou complexo aquático" },
      { value: "reforma_coletiva", label: "Reforma de piscina coletiva" },
      { value: "lazer_hotel", label: "Área de lazer para hotel ou resort" },
      { value: "revestimento_submerso", label: "Troca de revestimento com a piscina cheia" },
      { value: "manutencao_expressa", label: "Manutenção expressa" },
      { value: "casa_maquinas", label: "Modernização da casa de máquinas" },
      { value: "seguranca_operacao", label: "Avaliação de segurança e operação" },
      { value: "nao_sei", label: "Ainda não sei" },
    ],
    cidadeAjuda: "Município onde fica o empreendimento.",
    detalheAjuda: "Por exemplo: nome da empresa, tipo de local ou o que precisa ser feito.",
    detalheMax: 200,
    serviceIntent: "COMMERCIAL_POOL",
    experimentId: "LP-GERAL-COMMERCIAL-POOL",
    assunto: "avaliação para piscina corporativa",
    prazoNaMensagem: false,
    contexto: "corporativo_institucional",
  },
  "vazamento-rj": {
    id: "vazamento",
    pagina: "Vazamento em Piscinas no RJ",
    campo: "sinal",
    rotulo: "Sinal observado",
    pergunta: "O que está acontecendo?",
    opcoes: [
      { value: "nivel_baixando", label: "Nível baixando" },
      { value: "suspeita_tubulacao", label: "Suspeita na tubulação" },
      { value: "umidade_entorno", label: "Umidade no entorno" },
      { value: "ja_reparei", label: "Já reparei e voltou" },
      { value: "nao_sei", label: "Não sei dizer" },
    ],
    cidadeAjuda: "Município onde fica a piscina.",
    detalheAjuda: "Por exemplo: quanto o nível baixa por dia ou onde aparece a umidade.",
    detalheMax: 300,
    serviceIntent: "POOL_LEAK_DETECTION",
    experimentId: "HV-RJ-POOL-LEAK-DETECTION",
    assunto: "avaliação de vazamento em piscina",
    prazoNaMensagem: true,
  },
  "vazamento": {
    id: "vazamento",
    pagina: "Vazamento em Piscinas",
    campo: "sinal",
    rotulo: "Sinal observado",
    pergunta: "O que está acontecendo?",
    opcoes: [
      { value: "nivel_baixando", label: "Nível baixando" },
      { value: "suspeita_tubulacao", label: "Suspeita na tubulação" },
      { value: "umidade_entorno", label: "Umidade no entorno" },
      { value: "ja_reparei", label: "Já reparei e voltou" },
      { value: "nao_sei", label: "Não sei dizer" },
    ],
    cidadeAjuda: "Município onde fica a piscina.",
    detalheAjuda: "Por exemplo: quanto o nível baixa por dia ou onde aparece a umidade.",
    detalheMax: 300,
    serviceIntent: "POOL_LEAK_DETECTION",
    experimentId: "LP-GERAL-POOL-LEAK-DETECTION",
    assunto: "avaliação de vazamento em piscina",
    prazoNaMensagem: true,
  },
  "piscinas-rj": {
    id: "piscinas-rj",
    pagina: "Construção de Piscinas no RJ",
    campo: "tipo",
    rotulo: "Tipo de projeto",
    pergunta: "O que você quer construir?",
    opcoes: [
      { value: "casa_pronta", label: "Piscina em casa pronta" },
      { value: "casa_em_obra", label: "Piscina em casa em construção" },
      { value: "cobertura_laje", label: "Piscina em cobertura ou laje" },
      { value: "pesquisando", label: "Ainda estou pesquisando" },
    ],
    cidadeAjuda: "Município onde fica o projeto.",
    detalheAjuda: "Por exemplo: espaço disponível, borda infinita, prainha ou aquecimento.",
    detalheMax: 200,
    serviceIntent: "POOL_CONSTRUCTION",
    experimentId: "HV-RJ-POOL-CONSTRUCTION",
    assunto: "avaliação para construção de piscina",
    prazoNaMensagem: false,
  },
  "piscinas": {
    id: "piscinas",
    pagina: "Construção de Piscinas",
    campo: "tipo",
    rotulo: "Tipo de projeto",
    pergunta: "O que você quer construir?",
    opcoes: [
      { value: "casa_pronta", label: "Piscina em casa pronta" },
      { value: "casa_em_obra", label: "Piscina em casa em construção" },
      { value: "cobertura_laje", label: "Piscina em cobertura ou laje" },
      { value: "pesquisando", label: "Ainda estou pesquisando" },
    ],
    cidadeAjuda: "Município onde fica o projeto.",
    detalheAjuda: "Por exemplo: espaço disponível, borda infinita, prainha ou aquecimento.",
    detalheMax: 200,
    serviceIntent: "POOL_CONSTRUCTION",
    experimentId: "LP-GERAL-POOL-CONSTRUCTION",
    assunto: "avaliação para construção de piscina",
    prazoNaMensagem: false,
  },
  "reforma-rj": {
    id: "reforma",
    pagina: "Reforma de Piscinas no RJ",
    campo: "tipo",
    rotulo: "Reforma desejada",
    pergunta: "O que você quer reformar?",
    opcoes: [
      { value: "revestimento", label: "Revestimento ou acabamento" },
      { value: "iluminacao_aquecimento", label: "Iluminação ou aquecimento" },
      { value: "automacao", label: "Automação" },
      { value: "completa", label: "Reforma completa" },
      { value: "nao_sei", label: "Não sei dizer" },
    ],
    cidadeAjuda: "Município onde fica a piscina.",
    detalheAjuda: "Por exemplo: o que está desgastado ou o que você quer mudar.",
    detalheMax: 200,
    serviceIntent: "MAJOR_RENOVATION",
    experimentId: "HV-RJ-MAJOR-RENOVATION",
    assunto: "avaliação para reforma de piscina",
    prazoNaMensagem: false,
  },
  "reforma": {
    id: "reforma",
    pagina: "Reforma de Piscinas",
    campo: "tipo",
    rotulo: "Reforma desejada",
    pergunta: "O que você quer reformar?",
    opcoes: [
      { value: "revestimento", label: "Revestimento ou acabamento" },
      { value: "iluminacao_aquecimento", label: "Iluminação ou aquecimento" },
      { value: "automacao", label: "Automação" },
      { value: "formato_praia", label: "Alterar formato, profundidade ou criar praia, escada ou spa" },
      { value: "problemas_recorrentes", label: "Corrigir problemas recorrentes" },
      { value: "completa", label: "Reforma completa" },
      { value: "nao_sei", label: "Não sei dizer" },
    ],
    cidadeAjuda: "Município onde fica a piscina.",
    detalheAjuda: "Por exemplo: o que está desgastado ou o que você quer mudar.",
    detalheMax: 200,
    serviceIntent: "MAJOR_RENOVATION",
    experimentId: "LP-GERAL-MAJOR-RENOVATION",
    assunto: "avaliação para reforma de piscina",
    prazoNaMensagem: false,
  },
  "lazer": {
    id: "lazer",
    pagina: "Área de Lazer e Gourmet com Piscina",
    campo: "tipo",
    rotulo: "Área de lazer",
    pergunta: "O que entra no projeto?",
    opcoes: [
      { value: "completo", label: "Projeto completo" },
      { value: "gourmet", label: "Área gourmet" },
      { value: "deck", label: "Deck" },
      { value: "cobertura_pergolado", label: "Cobertura e pergolado" },
      { value: "paisagismo_iluminacao", label: "Paisagismo e iluminação" },
      { value: "reforma_area", label: "Reforma de toda a área de lazer" },
      { value: "nao_sei", label: "Ainda não sei" },
    ],
    cidadeAjuda: "Município onde fica o projeto.",
    detalheAjuda: "Por exemplo: espaço disponível ou se já existe piscina.",
    detalheMax: 200,
    serviceIntent: "LEISURE_AREA",
    experimentId: "LP-GERAL-LEISURE-AREA",
    assunto: "avaliação para área de lazer",
    prazoNaMensagem: false,
  },
  "fibra-rj": {
    id: "fibra",
    pagina: "Restauração de Piscina de Fibra no RJ",
    campo: "tipo",
    rotulo: "Tipo de serviço",
    pergunta: "Qual serviço na piscina de fibra?",
    opcoes: [
      { value: "restauracao", label: "Restauração" },
      { value: "reforma", label: "Reforma" },
      { value: "instalacao", label: "Instalação" },
      { value: "nao_sei", label: "Não sei dizer" },
    ],
    cidadeAjuda: "Município onde fica a piscina.",
    detalheAjuda: "Por exemplo: desbotamento, trincas ou desgaste.",
    detalheMax: 200,
    serviceIntent: "FIBERGLASS_POOL_RESTORATION",
    experimentId: "HV-RJ-FIBERGLASS-RESTORATION",
    assunto: "avaliação de piscina de fibra",
    prazoNaMensagem: true,
  },
  "fibra": {
    id: "fibra",
    pagina: "Restauração de Piscina de Fibra",
    campo: "tipo",
    rotulo: "Tipo de serviço",
    pergunta: "Qual serviço na piscina de fibra?",
    opcoes: [
      { value: "restauracao", label: "Restauração" },
      { value: "reforma", label: "Reforma" },
      { value: "instalacao", label: "Instalação" },
      { value: "nao_sei", label: "Não sei dizer" },
    ],
    cidadeAjuda: "Município onde fica a piscina.",
    detalheAjuda: "Por exemplo: desbotamento, trincas ou desgaste.",
    detalheMax: 200,
    serviceIntent: "FIBERGLASS_POOL_RESTORATION",
    experimentId: "LP-GERAL-FIBERGLASS-RESTORATION",
    assunto: "avaliação de piscina de fibra",
    prazoNaMensagem: true,
  },
  // O Atlas registra sauna e área de lazer com o mesmo código. O que separa as duas é
  // o rótulo abaixo, no começo da necessidade, e a página de origem.
  "sauna": {
    id: "sauna",
    pagina: "Sauna e Spa",
    campo: "tipo",
    rotulo: "Sauna ou spa",
    pergunta: "O que você procura?",
    opcoes: [
      { value: "seca", label: "Sauna seca" },
      { value: "vapor", label: "Sauna a vapor" },
      { value: "spa_ofuro", label: "Spa ou ofurô" },
      { value: "spa_independente", label: "Spa independente da piscina" },
      { value: "nao_sei", label: "Ainda não sei" },
    ],
    cidadeAjuda: "Município onde fica o projeto.",
    detalheAjuda: "Por exemplo: espaço disponível ou o ambiente onde vai ficar.",
    detalheMax: 200,
    serviceIntent: "SAUNA_SPA",
    experimentId: "LP-GERAL-SAUNA-SPA",
    assunto: "avaliação para sauna ou spa",
    prazoNaMensagem: false,
  },
  "reparo-subaquatico": {
    id: "reparo-subaquatico",
    pagina: "Reparo Subaquático de Piscinas",
    campo: "tipo",
    rotulo: "Reparo subaquático",
    pergunta: "O que precisa de reparo?",
    opcoes: [
      { value: "revestimento_solto", label: "Revestimento ou azulejo solto" },
      { value: "revestimento_danificado", label: "Revestimento ou azulejo danificado" },
      { value: "rejunte", label: "Rejunte" },
      { value: "ralos_componentes", label: "Ralos ou outros componentes" },
      { value: "nao_sei", label: "Não sei dizer" },
    ],
    local: {
      pergunta: "Onde fica a piscina?",
      opcoes: [
        { value: "residencial", label: "Residência particular" },
        { value: "corporativo_institucional", label: "Clube, hotel, condomínio ou empresa" },
      ],
    },
    cidadeAjuda: "Município onde fica a piscina.",
    detalheAjuda: "Por exemplo: o tamanho da área.",
    detalheMax: 200,
    serviceIntent: "UNDERWATER_REPAIR",
    experimentId: "LP-GERAL-UNDERWATER-REPAIR",
    assunto: "avaliação para reparo subaquático",
    prazoNaMensagem: false,
  },
  "troca-subaquatica": {
    id: "troca-subaquatica",
    pagina: "Troca Subaquática de Revestimento",
    campo: "objetivo",
    rotulo: "Troca subaquática de revestimento",
    pergunta: "Qual é o seu objetivo?",
    opcoes: [
      { value: "clube_academia", label: "Clube ou academia — não podemos parar" },
      { value: "condominio_hotel", label: "Condomínio ou hotel — piscina coletiva" },
      { value: "pastilhas_soltando", label: "Pastilhas soltando em trechos" },
      { value: "avaliar", label: "Quero avaliar sem compromisso" },
    ],
    perguntaPrazo: "Para quando você pensa nisso?",
    prazos: [
      { value: "urgente", label: "O quanto antes" },
      { value: "proximos_meses", label: "Em até 3 meses" },
      { value: "proximos_meses", label: "Em 3 a 6 meses" },
      { value: "aberto", label: "Ainda planejando" },
    ],
    perguntaContato: "Como podemos te chamar — e te responder?",
    local: {
      pergunta: "Onde fica a piscina?",
      opcoes: [
        { value: "residencial", label: "Residência particular" },
        { value: "corporativo_institucional", label: "Clube, hotel, condomínio ou empresa" },
      ],
    },
    cidadeAjuda: "Município onde fica a piscina.",
    detalheAjuda: "Por exemplo: o tamanho do trecho.",
    detalheMax: 200,
    serviceIntent: "UNDERWATER_REPAIR",
    experimentId: "LP-TROCA-SUBAQUATICA",
    assunto: "avaliação para troca subaquática de revestimento",
    prazoNaMensagem: false,
  },
} as const satisfies Record<string, BriefingServico>;

export type BriefingSlug = keyof typeof BRIEFINGS;

const LPS: Record<string, BriefingServico> = BRIEFINGS;

/** Botão flutuante: a conversa abre dizendo de que página a pessoa veio. Fora das LPs, nada. */
export function mensagemDaPagina(caminho: string): string | undefined {
  const slug = /^\/lp\/([^/]+)\/?$/.exec(caminho)?.[1];
  const pagina = slug ? LPS[slug]?.pagina : undefined;
  return pagina && `Olá! Vim pela página de ${pagina} da Royal Splash e quero conversar sobre meu projeto.`;
}
