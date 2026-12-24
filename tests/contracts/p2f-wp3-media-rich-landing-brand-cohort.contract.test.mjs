import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const ROOT = process.cwd();
const read = (file) => readFile(path.join(ROOT, file), "utf8");
const sha = (value) => createHash("sha256").update(value).digest("hex");
// RS-02.12-F: única frase aprovada com a palavra "garantia"; em outra forma, o contrato reprova.
const APPROVED_G5 = "Não anunciamos prazos, garantias absolutas ou parcelamentos que não estejam validados para o seu caso concreto.";

const EXPECTED_VISIBLE_TEXT_SHA = "f7b6a2acec1c38b340effa8fa04977f28e37748c5207d14819d2c59a21b7819f";
const EXPECTED_VISIBLE_TEXT = "Sauna e Spa de Alto Padrão — Royal Splash ✓ Projetos sob medida Sauna e spa projetados para o seu espaço e a sua rotina Saunas e spas personalizados, com materiais e acabamento definidos em contrato, conforme o projeto. Solicitar orçamento exclusivo WhatsApp Atendemos todo o Estado do Rio de Janeiro. Nossos Serviços 01 Sauna Seca e a Vapor Projetos personalizados com sistemas de aquecimento. 02 Spa e Ofurô Espaços completos de relaxamento, integrados à área de lazer. O que está incluído Você sabe o que a Royal faz, o que é avaliado no local e o que só é definido depois do diagnóstico. 01 Sauna seca ou a vapor Dimensionamento do ambiente, isolamento, equipamento e acabamentos adequados a cada tipo. 02 Spa e hidromassagem Spa integrado à piscina ou independente, com jatos, assentos e aquecimento dimensionados. 03 Integração hidráulica e elétrica Circuitos e alimentação previstos no projeto. Ambientes existentes podem ser adequados, mediante avaliação técnica. 04 Acabamento no padrão Royal Madeira, pedra e iluminação no mesmo nível estético do restante da área de lazer. Bem-estar em cada detalhe Quando planejados em conjunto, sauna, spa e piscina formam um circuito de uso real: água, calor e descanso no mesmo ritual. Projetamos saunas secas e a vapor, ofurôs e espaços de spa completos, integrados à arquitetura da sua casa. Materiais nobres, sistemas de aquecimento eficientes e acabamento impecável. Do projeto à instalação, cuidamos de cada etapa com a mesma excelência que aplicamos em nossas piscinas. Projetos sob medida Materiais e acabamentos definidos em contrato Como acontece Um recorte do Método Royal (Entender, Conceber, Integrar, Conduzir, Executar, Entregar) aplicado a este serviço. 01 Definição do circuito Como você quer usar: pós-treino, relaxamento, receber. O desenho parte do ritual. 02 Projeto integrado Sauna, spa e, quando houver, piscina resolvidos juntos, com escopo e investimento apresentados. 03 Execução e instalações Estrutura, equipamentos e acabamentos instalados e testados por etapa. 04 Entrega e uso Testes de temperatura e jatos, com orientação de uso e manutenção. Por que a Royal Splash? Quem projeta, executa Acompanhamento pelo mesmo responsável técnico do projeto à entrega, observadas as atribuições profissionais e o escopo contratado. Escopo antes de preço Você recebe o que está incluído, o que depende de diagnóstico e o investimento, antes de decidir. Sem promessa vazia Não anunciamos prazos, garantias absolutas ou parcelamentos que não estejam validados para o seu caso concreto. Atendimento Premium Consultoria exclusiva do primeiro contato à entrega. Tecnologia de Ponta Sistemas de aquecimento e automação modernos. Perguntas frequentes Como escolher entre sauna seca e sauna a vapor? A escolha depende das preferências de uso, do espaço disponível, da ventilação, da infraestrutura e das características de cada sistema. A avaliação técnica ajuda a identificar a solução adequada. Posso instalar um spa aquecido junto à piscina? Sim. Podemos avaliar spas integrados ou independentes, incluindo hidromassagem e aquecimento, conforme a infraestrutura e o projeto. É possível instalar sauna em uma área de piscina existente? Sim, desde que a avaliação técnica confirme as condições necessárias de espaço, instalações e segurança. A manutenção de sauna e spa é diferente da manutenção da piscina? Sim. Cada sistema possui equipamentos, condições de operação e rotinas específicas de limpeza e manutenção. As orientações dependem da solução instalada. Qual a diferença entre sauna seca e a vapor? A sauna seca utiliza calor gerado por pedras ou resistências, oferecendo um ambiente de baixa umidade. A sauna a vapor funciona com geradores dedicados, proporcionando alta umidade e calor envolvente. Quais tipos de acabamentos são utilizados? Depende do tipo de sauna e do projeto: madeiras para saunas secas e pedras ou pastilhas para saunas a vapor e spas são opções comuns. Materiais e acabamento são definidos em contrato, conforme o projeto. O projeto inclui os sistemas de aquecimento? Sim. Projetamos a infraestrutura completa, especificando e instalando os geradores de vapor ou aquecedores adequados para o volume do seu ambiente. Como solicitar um orçamento ou avaliação? Responda ao briefing desta página, uma pergunta por vez. No fim, com o seu aceite, registramos o seu contato. Pronto para criar seu espaço de bem-estar? Falar com um especialista Briefing guiado · Sauna e spa Uma pergunta por vez Responda clicando nas opções. No fim, com o seu aceite, registramos o seu contato . Atendemos todo o Estado do Rio de Janeiro.";

const EXPECTED_LAZER_VISIBLE_TEXT_SHA = "9dfb82368410d3a330170ea6c5333f3b3066315575fa65b63784796b5f493416";
const EXPECTED_LAZER_VISIBLE_TEXT = "Áreas de Lazer de Alto Padrão — Royal Splash ✓ Projeto integrado Sua área de lazer completa, do projeto à entrega Piscina, área gourmet e convivência pensadas em conjunto. Solicitar orçamento exclusivo WhatsApp Atendemos todo o Estado do Rio de Janeiro. Nossos Serviços Piscina, deck, área gourmet e paisagismo integrados em um só projeto. 01 Projeto Integrado Piscina, deck e área gourmet planejados como um conjunto. 02 Paisagismo e Iluminação Integração dos elementos externos ao ambiente de lazer. O que está incluído Você sabe o que a Royal faz, o que é avaliado no local e o que só é definido depois do diagnóstico. 01 Layout completo do conjunto Piscina, deck, área gourmet, banheiro externo e circulação resolvidos em um único desenho, conforme o escopo contratado. 02 Cobertura e sombra Pergolados e coberturas planejados conforme a orientação solar do terreno, as áreas de sombra e a circulação. 03 Gourmet equipado Churrasqueira, bancada e infraestrutura hidráulica, elétrica e de gás previstas no projeto, conforme o escopo contratado. 04 Iluminação e noite Cenas de luz para piscina e convivência, do almoço ao jantar. Excelência em cada detalhe Quando piscina e área gourmet nascem separadas, o resultado pode ser circulação ruim, sombra no lugar errado e churrasqueira longe da água. Projetadas juntas, podem virar o ambiente mais usado da casa. Uma área de lazer de verdade vai além da piscina: deck, área gourmet, paisagismo e iluminação integrados formam um espaço pensado pra viver, receber e relaxar. Cuidamos de todo o projeto — arquitetura, execução e acabamento — com o mesmo padrão de excelência em cada etapa. Projeto integrado (piscina, deck, gourmet) Paisagismo e iluminação sob medida Como acontece Um recorte do Método Royal (Entender, Conceber, Integrar, Conduzir, Executar, Entregar) aplicado a este serviço. 01 Conversa de como você recebe Quantas pessoas, com que frequência, em que horários: o projeto nasce do uso. 02 Desenho do conjunto Layout, materiais e escopo apresentados antes da obra. 03 Execução integrada Piscina e área gourmet executadas em sequência planejada. 04 Entrega pronta para uso Água, luz, equipamentos e área gourmet testados na entrega, conforme o escopo contratado. Por que a Royal Splash? Quem projeta, executa Acompanhamento pelo mesmo responsável técnico do projeto à entrega, observadas as atribuições profissionais e o escopo contratado. Escopo antes de preço Você recebe o que está incluído, o que depende de diagnóstico e o investimento, antes de decidir. Sem promessa vazia Não anunciamos prazos, garantias absolutas ou parcelamentos que não estejam validados para o seu caso concreto. Atendimento Premium Consultoria exclusiva do primeiro contato à entrega. Conforto e Tecnologia Automação, aquecimento e iluminação integrados ao projeto conforme a necessidade de cada espaço. Perguntas frequentes Preciso contratar toda a área gourmet ou posso executar apenas a piscina? É possível avaliar serviços individuais ou um projeto integrado. O escopo é definido conforme as necessidades e as condições do imóvel. Já tenho piscina. Posso acrescentar uma área gourmet? Sim, mediante avaliação do espaço, da circulação e da infraestrutura existente. Vocês constroem banheiros externos? Sim. Banheiros de apoio podem fazer parte do projeto, conforme as instalações disponíveis e as condições técnicas. O projeto considera a posição do sol? Sim. A orientação solar, as áreas de sombra e a circulação são consideradas no planejamento de piscinas, pergolados, coberturas e espaços de convivência. O que está incluso no projeto de área de lazer? Piscina, deck, área gourmet, paisagismo e iluminação são planejados como um único projeto integrado — você recebe a visualização completa antes de aprovar. Vocês cuidam do paisagismo também? Sim. Paisagismo e iluminação fazem parte do projeto integrado, pensados junto com a arquitetura de todo o espaço. É possível fazer em etapas, respeitando o orçamento? Sim. Planejamos o projeto completo, mas a execução pode ser dividida em etapas, de acordo com sua prioridade e orçamento. Como solicitar uma avaliação e orçamento? Preencha o formulário desta página para compartilhar seu contexto e receber o contato da equipe Royal Splash. Pronto para transformar sua área de lazer? Falar com um especialista Briefing guiado · Área de lazer Uma pergunta por vez Responda clicando nas opções. No fim, com o seu aceite, registramos o seu contato . Atendemos todo o Estado do Rio de Janeiro.";

function normalizedControlledRouteText(source) {
  let template = source.replace(/^---[\s\S]*?---\s*/, "").replace(/<style\b[\s\S]*?<\/style>/g, "");
  const title = template.match(/<title>([^<]+)<\/title>/)?.[1]
    ?? template.match(/<LandingLayout\b[^>]*\btitle="([^"]+)"/)?.[1];
  assert.ok(title, "route title must remain extractable before and after migration");
  const faq = template.match(/\{\[\s*\{ pergunta:([\s\S]*?)\]\.map\(\(item\) => \([\s\S]*?\)\)\}/);
  if (faq) {
    const pairs = [...faq[0].matchAll(/\{ pergunta: '([^']+)', resposta: '([^']+)' \}/g)];
    assert.equal(pairs.length, (faq[0].match(/pergunta:/g) ?? []).length, "every FAQ entry must be readable by this contract");
    template = template.replace(faq[0], pairs.flatMap((match) => [match[1], match[2]]).join(" "));
  }
  const body = template
    .replace(/<head\b[\s\S]*?<\/head>/, " ")
    .replace(/<TituloDourado texto="([^"]+)"[^>]*>/g, " $1 ")
    .replace(/<LPFooter\b[^>]*\/>/g, " ")
    .replace(/<BotaoWhatsapp\b[^>]*\/>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return `${title} ${body}`;
}

const frozenSources = {
  "src/pages/lp/piscinas.astro": "9a630509dbb638947483cac88bc91a51bb76df46fda8d55c21d06ecc54dd09f5",
  "src/pages/lp/sauna.astro": "f7a1d6aa0432df64ef10e7dc24063a8b6d15b02e8eb4514d29d5a4dfe1b21dce",
  "src/layouts/LandingLayout.astro": "2e657686fe4de1e6daa9ba963ffa76e8813ecdc9d395f7d888e964fc2ef0b4fb",
  "src/components/LPHeader.astro": "2c34178a5be4199471d5c8b071ce0368da1d7f075a8abc7a4736ce83cf152171",
  "src/components/LPFooter.astro": "4d67b1db7e6d246e3d031f6086218d971efc03ec90f23d7cf6b1cb3d5d408749",
  "src/components/GaleriaZoom.astro": "e1ce05442f569a8bea3f3613124b95f4a096b8a51d44d646f7035f9e78191520",
  "src/components/FormularioGHL.astro": "2fb923c34600558a8d03bad47a446b18ea7b274919630fc1924ef2c116933e17",
  "src/components/BotaoWhatsapp.astro": "4e2b8db201fd41d56f70e9fb187eb27a7e6835949fc66d7092f943bed6f7c584",
  "src/styles/site-brand.css": "bdf56bcc5fcc3efb7dad7cda3a62bcc391963149e92f1c060a065207b1635090",
  "src/styles/site-primitives.css": "904be08e1f769ee5d1defa3bd0e041982355a6efdbec154672a68231c3c3a9ee",
  "src/styles/global.css": "25a3bef8e20689038a0881fe3946a124e5e71cd7eed113ac0a3832bae4b0f3b7",
};

test("Sauna and Lazer are the explicit authorized WP3 media-rich Brand consumers", async () => {
  const source = await read("src/pages/lp/sauna.astro");
  const lazer = await read("src/pages/lp/lazer.astro");
  for (const consumer of [source, lazer]) {
    assert.match(consumer, /import LandingLayout from '\.\.\/\.\.\/layouts\/LandingLayout\.astro'/);
    assert.match(consumer, /visualMode="brand"/);
    assert.match(consumer, /bodyClass="[^"]*site-primitive-page[^"]*"/);
    assert.match(consumer, /<LPHeader slot="header" visualMode="brand"/);
    assert.match(consumer, /<LPFooter slot="footer" visualMode="(?:brand|escuro)"/);
    assert.doesNotMatch(consumer, /<main\b/);
    assert.doesNotMatch(consumer, /\b(?:text|bg|color)-(?:piscina|marca|marca-suave|ouro)\b|--color-|Poppins|#[0-9a-f]{3,8}\b|gradient|glow|metallic/i);
  }
  for (const pattern of [
    /import LandingLayout from '\.\.\/\.\.\/layouts\/LandingLayout\.astro'/,
    /visualMode="brand"/,
    /bodyClass="[^"]*site-primitive-page[^"]*"/,
    /<LPHeader slot="header" visualMode="brand"/,
    /<LPFooter slot="footer" visualMode="escuro"/,
  ]) assert.match(source, pattern);
  assert.doesNotMatch(source, /<main\b/);
  assert.doesNotMatch(source, /\b(?:text|bg|color)-(?:piscina|marca|marca-suave|ouro)\b|--color-|Poppins|#[0-9a-f]{3,8}\b|gradient|glow|metallic/i);
  const reparoSubaquatico = await read("src/pages/lp/reparo-subaquatico.astro");
  for (const pattern of [
    /import LandingLayout from '\.\.\/\.\.\/layouts\/LandingLayout\.astro'/,
    /visualMode="brand"/,
    /bodyClass="[^"]*site-primitive-page[^"]*"/,
    /<LPHeader slot="header" visualMode="brand"/,
    /<LPFooter slot="footer" visualMode="(?:brand|escuro)"/,
  ]) assert.match(reparoSubaquatico, pattern);
  assert.doesNotMatch(reparoSubaquatico, /<main\b/);
  assert.doesNotMatch(reparoSubaquatico, /\b(?:text|bg|color)-(?:piscina|marca|marca-suave|ouro)\b|--color-|Poppins|#[0-9a-f]{3,8}\b|gradient|glow|metallic/i);
});

test("Lazer preserves metadata, tracking, conversion providers, and CTAs", async () => {
  const source = await read("src/pages/lp/lazer.astro");
  for (const pattern of [
    /title="Áreas de Lazer de Alto Padrão — Royal Splash"/,
    /description="Projetamos e construímos áreas de lazer completas — piscina, deck, área gourmet e paisagismo\."/,
    /robots="noindex, nofollow"/,
    /<link slot="head" rel="icon" type="image\/x-icon" href="\/favicon\.ico"/,
    /<GTMHead slot="head"/,
    /<GTMBody slot="body-start"/,
    /<BriefingGuiado slug="lazer" \/>/,
    /<BotaoWhatsapp rotulo="Falar no WhatsApp" slot="body-end"/,
    // RS-02.12: "WhatsApp" abre conversa; os links pedem solicitação e levam ao briefing.
    /<button type="button" class="[^"]*\babrir-whatsapp-modal\b">WhatsApp<\/button>/,
    /href="#orcamento"[^>]*>Solicitar orçamento exclusivo<\/a>/,
    /href="#orcamento"[^>]*>Falar com um especialista<\/a>/,
  ]) assert.match(source, pattern);
  assert.equal((source.match(/href="#orcamento"/g) ?? []).length, 2);
  assert.doesNotMatch(source, /inicie-seu-projeto|<a\b[^>]*whatsapp/i);
});

test("Lazer preserves responsive hero and exact GaleriaZoom media semantics", async () => {
  const source = await read("src/pages/lp/lazer.astro");
  assert.match(source, /src=\{servicoLazer\} alt="Área de lazer residencial" widths=\{\[390, 640, 768, 1024, 1280, 1536, 1792, 2400\]\} sizes="\(min-width: 1180px\) 600px, \(min-width: 821px\) 50vw, 100vw" priority/);
  assert.match(source, /<GaleriaZoom colunas="lpe-galeria" [^\n]*imagens=\{\[\s*\{ src: lazerGeral, alt: 'Área de lazer completa', legenda: 'Área de lazer completa' \},\s*\{ src: lazerGourmet, alt: 'Área gourmet integrada', legenda: 'Área gourmet integrada' \},\s*\{ src: lazerDeck, alt: 'Deck e paisagismo', legenda: 'Deck e paisagismo' \},\s*\{ src: lazerNoturno, alt: 'Área de lazer à noite', legenda: 'Área de lazer à noite' \},\s*\]\} \/>/);
  for (const asset of ["servicoLazer", "lazerGeral", "lazerGourmet", "lazerDeck", "lazerNoturno"]) assert.match(source, new RegExp(`import ${asset} from`));
  assert.doesNotMatch(source, /lightbox-img|galeria-zoom-item|querySelector/);
});

test("Lazer preserves four route-local FAQ disclosures with exact controlled copy", async () => {
  const source = await read("src/pages/lp/lazer.astro");
  assert.equal((source.match(/<details class="lpe-pergunta">/g) ?? []).length, 1, "one mapped details template must render the controlled entries");
  assert.equal((source.match(/\{ pergunta:/g) ?? []).length, 8);
  for (const text of [
    "Preciso contratar toda a área gourmet ou posso executar apenas a piscina?",
    "É possível avaliar serviços individuais ou um projeto integrado. O escopo é definido conforme as necessidades e as condições do imóvel.",
    "Já tenho piscina. Posso acrescentar uma área gourmet?",
    "Sim, mediante avaliação do espaço, da circulação e da infraestrutura existente.",
    "Vocês constroem banheiros externos?",
    "Sim. Banheiros de apoio podem fazer parte do projeto, conforme as instalações disponíveis e as condições técnicas.",
    "O projeto considera a posição do sol?",
    "Sim. A orientação solar, as áreas de sombra e a circulação são consideradas no planejamento de piscinas, pergolados, coberturas e espaços de convivência.",
    "O que está incluso no projeto de área de lazer?",
    "Piscina, deck, área gourmet, paisagismo e iluminação são planejados como um único projeto integrado — você recebe a visualização completa antes de aprovar.",
    "Vocês cuidam do paisagismo também?",
    "Sim. Paisagismo e iluminação fazem parte do projeto integrado, pensados junto com a arquitetura de todo o espaço.",
    "É possível fazer em etapas, respeitando o orçamento?",
    "Sim. Planejamos o projeto completo, mas a execução pode ser dividida em etapas, de acordo com sua prioridade e orçamento.",
    "Como solicitar uma avaliação e orçamento?",
    "Preencha o formulário desta página para compartilhar seu contexto e receber o contato da equipe Royal Splash.",
  ]) assert.ok(source.includes(text));
  assert.doesNotMatch(source, /FAQPage|application\/ld\+json/);
});

test("Lazer normalized visible copy is byte-equivalent to its pre-mutation baseline", async () => {
  const visibleText = normalizedControlledRouteText(await read("src/pages/lp/lazer.astro"));
  assert.equal(visibleText, EXPECTED_LAZER_VISIBLE_TEXT);
  assert.equal(sha(visibleText), EXPECTED_LAZER_VISIBLE_TEXT_SHA);
});

test("Lazer introduces no new proof or claim categories", async () => {
  const source = await read("src/pages/lp/lazer.astro");
  assert.doesNotMatch(source.replace(APPROVED_G5, ""), /cliente|case study|estudo de caso|portf[oó]lio|certificad|garantia|SLA|depoimento|before|after|antes\/depois/i);
});

test("Sauna preserves metadata, tracking, conversion providers, and CTAs", async () => {
  const source = await read("src/pages/lp/sauna.astro");
  for (const pattern of [
    /title="Sauna e Spa de Alto Padrão — Royal Splash"/,
    /description="Construção e instalação de saunas e spas personalizados\. Conforto e bem-estar\."/,
    /robots="noindex, nofollow"/,
    /<link slot="head" rel="icon" type="image\/x-icon" href="\/favicon\.ico"/,
    /<GTMHead slot="head"/,
    /<GTMBody slot="body-start"/,
    /<BriefingGuiado slug="sauna" \/>/,
    /<BotaoWhatsapp rotulo="Falar no WhatsApp" slot="body-end"/,
    // RS-02.12: "WhatsApp" abre conversa; os links pedem solicitação e levam ao briefing.
    /<button type="button" class="[^"]*\babrir-whatsapp-modal\b">WhatsApp<\/button>/,
    /href="#orcamento"[^>]*>Solicitar orçamento exclusivo<\/a>/,
    /href="#orcamento"[^>]*>Falar com um especialista<\/a>/,
  ]) assert.match(source, pattern);
  assert.equal((source.match(/href="#orcamento"/g) ?? []).length, 2);
  assert.doesNotMatch(source, /inicie-seu-projeto|<a\b[^>]*whatsapp/i);
});

test("Sauna preserves responsive hero and exact GaleriaZoom media semantics", async () => {
  const source = await read("src/pages/lp/sauna.astro");
  assert.match(source, /src=\{servicoSauna\} alt="Sauna e spa residenciais" widths=\{\[390, 640, 768, 1024, 1280, 1536, 1792, 2400\]\} sizes="\(min-width: 1180px\) 600px, \(min-width: 821px\) 50vw, 100vw" priority/);
  assert.match(source, /<GaleriaZoom colunas="lpe-galeria" [^\n]*imagens=\{\[\s*\{ src: saunaInterior, alt: 'Sauna residencial de alto padrão', legenda: 'Sauna residencial' \},\s*\{ src: saunaSpa, alt: 'Spa e ofurô', legenda: 'Spa e ofurô' \},\s*\{ src: saunaEspacoIntegrado, alt: 'Espaço integrado de spa', legenda: 'Espaço integrado de spa' \},\s*\{ src: saunaAquecedor, alt: 'Detalhe do aquecedor de sauna', legenda: 'Aquecedor de sauna' \},\s*\]\} \/>/);
  for (const asset of ["servicoSauna", "saunaInterior", "saunaSpa", "saunaAquecedor", "saunaEspacoIntegrado"]) assert.match(source, new RegExp(`import ${asset} from`));
  assert.doesNotMatch(source, /lightbox-img|galeria-zoom-item|querySelector/);
});

test("Sauna normalized visible copy is byte-equivalent to its pre-mutation baseline", async () => {
  const visibleText = normalizedControlledRouteText(await read("src/pages/lp/sauna.astro"));
  assert.equal(visibleText, EXPECTED_VISIBLE_TEXT);
  assert.equal(sha(visibleText), EXPECTED_VISIBLE_TEXT_SHA);
});

test("Sauna introduces no new proof or claim categories", async () => {
  const source = await read("src/pages/lp/sauna.astro");
  assert.doesNotMatch(source.replace(APPROVED_G5, ""), /cliente|case study|estudo de caso|portf[oó]lio|certificad|garantia|SLA|depoimento|before|after|antes\/depois/i);
});

test("GaleriaZoom and every protected shared or held production source retain pre-mutation fingerprints", async () => {
  for (const [file, fingerprint] of Object.entries(frozenSources)) assert.equal(sha(await read(file)), fingerprint, `${file} drifted`);
});
