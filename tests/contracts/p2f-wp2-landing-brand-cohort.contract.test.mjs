import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const ROOT = process.cwd();
const read = (file) => readFile(path.join(ROOT, file), "utf8");
const sha = (value) => createHash("sha256").update(value).digest("hex");
const EXPECTED_VISIBLE_TEXT_SHA = "2efdd039a757bfa6f9b1aa9c5f4c80f32b46a89f7f51ed582761c685d0863a0d";
const EXPECTED_VISIBLE_TEXT = "Detecção de Vazamento em Piscinas — Royal Splash ✓ Investigação e Diagnóstico Sua piscina está perdendo água? Nível baixando além da evaporação, conta de água subindo e a dúvida: é estrutura, revestimento ou tubulação? Solicitar orçamento exclusivo WhatsApp Atendemos todo o Estado do Rio de Janeiro. Investigação antes da intervenção Cada sinal de perda de água precisa ser avaliado de acordo com as características da piscina. A investigação ajuda a identificar indícios e possíveis fontes do problema antes da definição da intervenção mais adequada. Investigação da estrutura, tubulação e revestimento Intervenção definida de acordo com cada situação O que está incluído Você sabe o que a Royal faz, o que é avaliado no local e o que só é definido depois do diagnóstico. 01 Evaporação ou perda real O primeiro passo é separar a evaporação normal da perda de água. Quando aplicável, orientamos verificações preliminares. 02 Conferência da piscina Estrutura, revestimento, ralos, retornos, skimmer, iluminação e casa de máquinas. 03 Sinais do entorno Umidade, manchas, piso ou deck cedendo e áreas sempre molhadas. Nossos Serviços Investigação completa para encontrar o vazamento e resolver com segurança e sem quebra desnecessária. 01 Investigação e Diagnóstico Avaliação técnica para identificar indícios e possíveis fontes de perda de água na estrutura, tubulação ou revestimento. 02 Reparo e Intervenção Definição e execução da correção estrutural ou hidráulica adequada para o seu caso. 03 Conclusão por escrito Você recebe por escrito a conclusão do diagnóstico: o que os testes indicaram e o caminho de reparo proposto. 04 Entrega orientada Na entrega, você recebe orientações de manutenção. Estrutura ou tubulação? Testes por setor A Royal testa por exclusão, setor por setor, para reduzir a intervenção ao trecho indicado pelos testes, e só então propõe o reparo. Cada setor é avaliado separadamente, para que a intervenção, se houver, já comece direcionada. 01 Pressão por ramal Quando indicado, o ramal é testado com bomba de teste hidrostático e manômetro, conforme a prática brasileira, para isolar o que perde pressão. 02 Escuta acústica Aplicado conforme o caso, o equipamento de escuta ajuda a estreitar o trecho suspeito no deck e no entorno. 03 Dispositivos um a um Ralos, retornos, skimmer e pontos de iluminação também podem vazar e são avaliados individualmente, conforme o caso. 04 Tubulação externa Quando o reparo envolve tubulação externa, o trecho externo é refeito com material compatível com a instalação existente, definido na proposta, fora da caixa da piscina. Reparo e reteste Do relato à entrega, em quatro etapas. 01 Relato Você conta o que observou. A equipe retorna para combinar a visita. 02 Diagnóstico em campo Testes por exclusão, setor por setor: estrutura, revestimento ou hidráulica. 03 Reparo direcionado A intervenção se concentra no trecho indicado pelos testes, com escopo definido na proposta. 04 Reteste final O sistema é testado de novo e você confere o resultado. Por que a Royal Splash? Escopo antes de preço Você recebe o que está incluído, o que depende de diagnóstico e o investimento, antes de decidir. Sem promessa vazia Não anunciamos prazos, garantias absolutas ou parcelamentos que não estejam validados para o seu caso concreto. Avaliação Cuidadosa Análise criteriosa para definir a intervenção mais adequada para a sua piscina. Orientação Clara Transparência em todas as etapas, do diagnóstico inicial até a conclusão do reparo. Condições de pagamento Valor da visita Quando houver cobrança pela visita, o valor é informado antes do agendamento. Proposta do reparo Havendo reparo, o escopo é definido em proposta. Condições na proposta As formas e as condições de pagamento são apresentadas na proposta, depois da avaliação técnica. Perguntas frequentes {[ { pergunta: 'Como sei se é vazamento ou só evaporação?', resposta: 'Alguns milímetros por dia podem ser evaporação, conforme sol e vento. Perda maior, constante ou que muda com a bomba ligada pode indicar vazamento. Quando aplicável, orientamos verificações preliminares.' }, { pergunta: 'O diagnóstico encontra o ponto exato?', resposta: 'Nem sempre. Os testes reduzem a área a um setor e, quando possível, a um trecho. Em alguns casos é preciso uma abertura exploratória limitada, combinada antes com você.' }, { pergunta: 'Precisa esvaziar a piscina?', resposta: 'Nem sempre. Muitos testes são feitos com ela cheia; o esvaziamento só entra quando necessário e é combinado antes.' }, { pergunta: 'Vai ser preciso quebrar o deck ou o revestimento?', resposta: 'Pode ser. A proposta é abrir o mínimo, no trecho indicado pelos testes. Se o acesso exigir uma abertura maior, isso consta da proposta.' }, { pergunta: 'E se for na tubulação enterrada?', resposta: 'O teste de pressão ajuda a isolar o ramal. O trecho externo é refeito fora da caixa da piscina, com material compatível com a instalação existente, definido na proposta.' }, { pergunta: 'Quais são os sinais de que minha piscina pode ter um vazamento?', resposta: 'Perda constante e anormal do nível de água, poças persistentes ao redor da piscina ou um aumento inexplicável na conta de água são os principais indícios.' }, { pergunta: 'A Royal Splash também faz o reparo?', resposta: 'Sim, realizamos tanto a investigação inicial quanto a intervenção corretiva, oferecendo uma solução integrada para a sua piscina.' }, { pergunta: 'Como solicitar uma avaliação técnica?', resposta: 'Responda ao briefing desta página, uma pergunta por vez. No fim, com o seu aceite, registramos o seu contato.' }, ].map((item) => ( {item.pergunta} {item.resposta} ))} Não deixe o vazamento aumentar sua conta de água Falar com um especialista Briefing guiado · Vazamento em piscinas Uma pergunta por vez Responda clicando nas opções. No fim, com o seu aceite, registramos o seu contato . Atendemos todo o Estado do Rio de Janeiro.";

// Reforma
const EXPECTED_REFORMA_VISIBLE_TEXT_SHA = "adcf32afdb601b4dfee4a229014134c73a3c840dfad9f9f4839f01dc858bb5ab";
const EXPECTED_REFORMA_VISIBLE_TEXT = "Reforma de Piscinas — Royal Splash ✓ Revestimentos e acabamentos Reforma de piscinas em cada detalhe Sua piscina renovada, com soluções para estrutura, revestimento e equipamentos conforme a necessidade. Solicitar avaliação WhatsApp Atendemos todo o Estado do Rio de Janeiro. Renovação em cada detalhe Revestimento soltando, rejunte manchado, borda trincada, equipamento antigo. A avaliação separa o que é aparência do que é causa. Transformamos sua piscina atual em um espaço moderno e sofisticado. Novos revestimentos, atualização de iluminação e automação para trazer conforto e renovar o que já existe, com revestimento e acabamento definidos em contrato. Modernização de revestimentos e acabamentos Atualização tecnológica de luz e calor O que está incluído Você sabe o que a Royal faz, o que é avaliado no local e o que só é definido depois do diagnóstico. 01 Diagnóstico completo Avaliação de revestimento, estrutura, impermeabilização, hidráulica e casa de máquinas antes de propor qualquer intervenção. 02 Novo revestimento Remoção do material comprometido e aplicação de pastilha, porcelanato ou pedra, com impermeabilização refeita onde necessário. 03 Borda, deck e detalhes Troca ou recuperação de borda, deck, escada, iluminação e dispositivos. 04 Modernização de equipamentos Filtro, bomba e automação avaliados e atualizados quando fazem sentido técnico e econômico. Nossos Serviços Novos revestimentos, iluminação, aquecimento e automação para renovar piscinas existentes. 01 Revestimentos e acabamentos Renovação do revestimento e do acabamento da piscina existente. 02 Iluminação e aquecimento Atualização da iluminação e do aquecimento conforme o contexto da reforma. 03 Automação e modernização Integração de controle e modernização dos recursos da piscina. Como acontece 01 Diagnóstico na piscina 02 Proposta por camadas 03 Execução protegida 04 Entrega orientada Por que a Royal Splash? Quem projeta, executa Acompanhamento pelo mesmo responsável técnico do projeto à entrega, observadas as atribuições profissionais e o escopo contratado. Escopo antes de preço Você recebe o que está incluído, o que depende de diagnóstico e o investimento, antes de decidir. Sem promessa vazia Não anunciamos prazos, garantias absolutas ou parcelamentos que não estejam validados para o seu caso concreto. Atendimento Premium Consultoria exclusiva do primeiro contato à entrega. Tecnologia de Ponta Automação, aquecimento e tratamento de última geração. Condições de pagamento As condições de pagamento, a entrada e a eventual forma de financiamento são apresentadas na proposta, conforme o projeto e a análise do seu perfil. Número de parcelas e prazo só são informados na proposta, depois da avaliação. *Sujeito à análise de crédito e à documentação necessária, quando houver financiamento. Perguntas frequentes {[ { pergunta: 'Preciso trocar tudo ou dá para reformar por partes?', resposta: 'Dá para reformar por camadas. O diagnóstico mostra o que é urgente, o que é desejável e o que pode esperar.' }, { pergunta: 'Reforma resolve vazamento também?', resposta: 'Pode resolver, quando a origem é o revestimento ou a impermeabilização. Se for hidráulica, o reparo depende do diagnóstico e do escopo contratado.' }, { pergunta: 'Posso mudar o formato ou criar uma praia?', resposta: 'Alterações de formato e profundidade podem ser executadas quando a avaliação técnica confirmar a viabilidade estrutural e as condições necessárias para a intervenção.' }, { pergunta: 'A piscina fica quanto tempo parada?', resposta: 'O prazo depende da extensão da reforma e das condições identificadas. O cronograma previsto é apresentado com a proposta.' }, { pergunta: 'Quais sinais indicam que uma piscina deve ser avaliada para reforma?', resposta: 'Revestimento desgastado, acabamento deteriorado e sistemas de iluminação, aquecimento ou automação desatualizados podem justificar uma avaliação.' }, { pergunta: 'É possível renovar o revestimento e o acabamento?', resposta: 'Sim. A renovação de revestimentos e acabamentos faz parte do escopo de reforma. A condição existente precisa ser avaliada para definir a abordagem adequada.' }, { pergunta: 'A reforma pode incluir iluminação, aquecimento e automação?', resposta: 'Esses recursos podem ser considerados na reforma conforme o contexto, a condição existente e as necessidades da piscina.' }, { pergunta: 'Como é definido o escopo da reforma?', resposta: 'A equipe avalia a piscina existente e as necessidades apresentadas para entender o contexto e definir os próximos passos.' }, { pergunta: 'Como solicitar uma avaliação e orçamento?', resposta: 'Responda ao briefing desta página, uma pergunta por vez. No fim, com o seu aceite, registramos o seu contato.' }, ].map((item) => ( {item.pergunta} {item.resposta} ))} Pronto para renovar sua piscina? Falar com um especialista Briefing guiado · Reforma de piscinas Uma pergunta por vez Responda clicando nas opções. No fim, com o seu aceite, registramos o seu contato . Atendemos todo o Estado do Rio de Janeiro.";
const EXPECTED_CORPORATIVO_VISIBLE_TEXT_SHA = "8041713341d86b7af1e4f96a82b8011ee773d500fedb9b8c7adbf59014cb9f92";
const EXPECTED_CORPORATIVO_VISIBLE_TEXT = "Soluções Corporativas em Piscinas — Royal Splash ✓ Atendimento dedicado Soluções Corporativas Piscinas coletivas com planejamento técnico, execução coordenada e operação considerada desde o projeto. Solicitar orçamento WhatsApp Atendemos todo o Estado do Rio de Janeiro. Nossos Serviços Piscinas, spas e áreas de lazer de alto padrão para hotéis, resorts, clubes e academias. 01 Piscinas Olímpicas e Complexos Aquáticos Projetamos e executamos piscinas semiolímpicas, olímpicas e recreativas para clubes, escolas, academias e centros esportivos. 02 Áreas de Lazer para Hotéis e Resorts Transformamos ambientes externos em diferenciais de experiência: piscinas, spas e saunas com paisagismo integrado. 03 Substituição Submersa de Revestimentos Troca de azulejos e revestimentos com a piscina cheia, evitando esvaziamento e minimizando a interrupção da operação. 04 Manutenção Expressa Recuperação emergencial da água com técnicas avançadas para estabelecimentos que não podem parar a operação. O que está incluído Você sabe o que a Royal faz, o que é avaliado no local e o que só é definido depois do diagnóstico. 01 Projeto para uso coletivo Dimensionamento de estrutura, hidráulica e filtragem para a demanda real de usuários do empreendimento. 02 Escopo formal e cronograma Proposta detalhada para análise da administração, diretoria ou assembleia, com etapas, cronograma e condições comerciais. 03 Reforma por fases Quando as condições técnicas e de segurança permitem, a execução é planejada por fases para preservar parte da operação. As interdições são definidas após avaliação. 04 Entrega documentada Testes, documentação técnica, manuais de operação e orientação à equipe de manutenção, conforme o escopo contratado. Estrutura e tecnologia para demandas empresariais Em condomínios, clubes e hotéis, a piscina é área crítica: uso intenso e responsabilidade técnica. A Royal projeta, constrói e reforma com escopo formal, cronograma e documentação técnica para síndicos e gestores. A Royal Splash atende hotéis, clubes, resorts, escolas de natação e condomínios que exigem execução impecável, cronograma planejado e acompanhado, com atenção às normas técnicas de segurança e acessibilidade aplicáveis a cada empreendimento. Projetos com padrão internacional Acessibilidade considerada no projeto, conforme os requisitos aplicáveis Como acontece Um recorte do Método Royal (Entender, Conceber, Integrar, Conduzir, Executar, Entregar) aplicado a este serviço. 01 Reunião técnica Levantamento com síndico, administradora ou engenharia do empreendimento. 02 Proposta para aprovação Escopo, cronograma e documentação técnica para a instância que decide. 03 Execução programada Obra conduzida com cronograma, comunicação formal e cuidado com as áreas comuns. 04 Entrega e operação Sistemas testados, documentação entregue e equipe local orientada. Por que empresas confiam na Royal Splash? Quem projeta, executa Acompanhamento pelo mesmo responsável técnico do projeto à entrega, observadas as atribuições profissionais e o escopo contratado. Escopo antes de preço Você recebe o que está incluído, o que depende de diagnóstico e o investimento, antes de decidir. Sem promessa vazia Não anunciamos prazos, garantias absolutas ou parcelamentos que não estejam validados para o seu caso concreto. Atendimento Dedicado Consultoria exclusiva do projeto à entrega. Padrão Internacional Acabamento e tecnologia à altura da sua marca. Perguntas frequentes {[ { pergunta: 'Vocês apresentam proposta formal para aprovação em assembleia?', resposta: 'Sim. Podemos estruturar escopo, cronograma, condições comerciais e documentação técnica para análise da administração, diretoria ou assembleia.' }, { pergunta: 'É possível reformar uma piscina coletiva sem interromper toda a operação?', resposta: 'Dependendo das condições técnicas e de segurança, podemos planejar a execução por fases, preservando parte da operação. A necessidade e a duração das interdições são definidas após avaliação.' }, { pergunta: 'Vocês atendem clubes, hotéis e academias?', resposta: 'Sim. Avaliamos projetos e reformas de piscinas para empreendimentos de uso coletivo, considerando demanda, infraestrutura e requisitos aplicáveis.' }, { pergunta: 'Quem responde tecnicamente pela obra?', resposta: 'A Royal Splash trabalha com acompanhamento pelo mesmo responsável técnico do projeto à entrega, observadas as atribuições profissionais e as responsabilidades formalizadas para cada serviço.' }, { pergunta: 'Vocês executam piscinas olímpicas e semiolímpicas?', resposta: 'Sim. Projetamos e executamos piscinas semiolímpicas, olímpicas e recreativas para academias e centros esportivos.' }, { pergunta: 'A Royal Splash oferece serviço de manutenção para empresas?', resposta: 'Sim. Oferecemos manutenção expressa e recuperação emergencial da qualidade da água para estabelecimentos que não podem parar.' }, { pergunta: 'O atendimento é exclusivo para o projeto?', resposta: 'Sim. Oferecemos consultoria exclusiva do projeto à entrega, com atendimento dedicado.' }, { pergunta: 'É possível trocar azulejos ou revestimentos sem esvaziar a piscina?', resposta: 'Sim. Nossa equipe realiza a substituição submersa de revestimentos com a piscina cheia, evitando o esvaziamento desnecessário e preservando a operação do ambiente.' }, ].map((item) => ( {item.pergunta} {item.resposta} ))} Vamos elevar o padrão do seu negócio? Invista em estrutura e tecnologia corporativa com a Royal Splash. Falar com nossa equipe Briefing guiado · Soluções corporativas Uma pergunta por vez Responda clicando nas opções. No fim, com o seu aceite, registramos o seu contato . Atendemos todo o Estado do Rio de Janeiro.";

function normalizedControlledRouteText(source) {
  const template = source
    .replace(/^---[\s\S]*?---\s*/, "")
    .replace(/<style\b[\s\S]*?<\/style>/g, "");
  const title = template.match(/<title>([^<]+)<\/title>/)?.[1]
    ?? template.match(/<LandingLayout\b[^>]*\btitle="([^"]+)"/)?.[1];
  assert.ok(title, "route title must remain extractable before and after migration");
  const controlledBody = template
    .replace(/<head\b[\s\S]*?<\/head>/, " ")
    .replace(/<TituloDourado texto="([^"]+)"[^>]*>/g, " $1 ")
    .replace(/<LPFooter\b[^>]*\/>/g, " ")
    .replace(/<BotaoWhatsapp\b[^>]*\/>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return `${title} ${controlledBody}`;
}

const protectedFingerprints = {
  "src/pages/lp/piscinas.astro": "9a630509dbb638947483cac88bc91a51bb76df46fda8d55c21d06ecc54dd09f5",
  "src/pages/lp/fibra.astro": "0f31f82486450503f92b186b1ad37fcd64ba4bd24e11f05f3fb7a7e8daeb6b1c",
  "src/layouts/LandingLayout.astro": "2e657686fe4de1e6daa9ba963ffa76e8813ecdc9d395f7d888e964fc2ef0b4fb",
  "src/components/LPHeader.astro": "2c34178a5be4199471d5c8b071ce0368da1d7f075a8abc7a4736ce83cf152171",
  "src/components/LPFooter.astro": "4d67b1db7e6d246e3d031f6086218d971efc03ec90f23d7cf6b1cb3d5d408749",
  "src/styles/site-brand.css": "bdf56bcc5fcc3efb7dad7cda3a62bcc391963149e92f1c060a065207b1635090",
  "src/styles/site-primitives.css": "904be08e1f769ee5d1defa3bd0e041982355a6efdbec154672a68231c3c3a9ee",
  "src/components/FormularioGHL.astro": "2fb923c34600558a8d03bad47a446b18ea7b274919630fc1924ef2c116933e17",
  "src/components/BotaoWhatsapp.astro": "4e2b8db201fd41d56f70e9fb187eb27a7e6835949fc66d7092f943bed6f7c584",
  "src/styles/global.css": "25a3bef8e20689038a0881fe3946a124e5e71cd7eed113ac0a3832bae4b0f3b7",
  "src/components/site/StructuredIntake.astro": "f4fa2c93a28bdb307530374885c17078eb56a1f08850d6410938067b5e2b4ce1",
  "src/pages/api/lead.ts": "3b84c0dd77c1c620bdb6c0be229429aebd6762c9e624a4b8d3da221547ac0a7f",
  "src/pages/api/site-lead-preview.ts": "84d272e897b11ab262218f267db4a72941df7941e00c019e64033d10e2daa1d9",
  "tests/browser/structured-intake.spec.ts": "f0e327e2c73e0b3ec2180bb4b71dc13a4ac3f58fcc31f8d3e3fc88263566bd92",
  "tests/contracts/lead-ingress.contract.test.mjs": "63e588dbbd8e4aac891ce3d4266a543f9c992810932aafa64b77b5dc36e585ee",
  "tests/contracts/mock-lead-ingress-adapter.contract.test.mjs": "bb910e0d978bbd5a49c57ef93da434ce9f311f4892a0c440707df947332251f0",
  "tests/safety/site-lead-preview-route.test.mjs": "01d522e4d85899958871bedb659634c319963ca56c4491cd58a99a0cac51c228",
};

test("WP2 landing cohort has exactly the authorized migration state", async () => {
  const vazamento = await read("src/pages/lp/vazamento.astro");
  const fibra = await read("src/pages/lp/fibra.astro");
  const reforma = await read("src/pages/lp/reforma.astro");
  const corporativo = await read("src/pages/lp/corporativo.astro");
  const sauna = await read("src/pages/lp/sauna.astro");
  const lazer = await read("src/pages/lp/lazer.astro");
  for (const source of [vazamento, fibra, reforma, corporativo, sauna, lazer]) {
    assert.match(source, /import LandingLayout/);
    assert.match(source, /visualMode="brand"/);
  }
  const piscinas = await read("src/pages/lp/piscinas.astro");
  assert.match(piscinas, /import LandingLayout/);
  assert.match(piscinas, /visualMode="brand"/);
  const reparoSubaquatico = await read("src/pages/lp/reparo-subaquatico.astro");
  assert.match(reparoSubaquatico, /import LandingLayout/);
  assert.match(reparoSubaquatico, /visualMode="brand"/);
});

test("vazamento preserves controlled copy without introducing claims or proof", async () => {
  const source = await read("src/pages/lp/vazamento.astro");
  const visibleText = normalizedControlledRouteText(source);
  assert.equal(visibleText, EXPECTED_VISIBLE_TEXT);
  assert.equal(sha(visibleText), EXPECTED_VISIBLE_TEXT_SHA);
  assert.doesNotMatch(source, /text-piscina|color-piscina|bg-piscina/);
});

test("vazamento preserves metadata, conversion, tracking, providers, and image delivery", async () => {
  const source = await read("src/pages/lp/vazamento.astro");
  for (const pattern of [
    /title="Detecção de Vazamento em Piscinas — Royal Splash"/,
    /description="Sua piscina está perdendo água\? Detectamos e reparamos vazamentos\."/,
    /robots="noindex, nofollow"/,
    /<GTMHead slot="head"/,
    /<GTMBody slot="body-start"/,
    /<BriefingGuiado slug="vazamento" \/>/,
    /<BotaoWhatsapp rotulo="Falar no WhatsApp" slot="body-end"/,
    /href="#orcamento"[^>]*>Falar com um especialista<\/a>/,
    /import heroVazamentoPanoramico from '\.\.\/\.\.\/assets\/vazamento-hero-panoramico\.png'/,
    /getImage\(\{ src: heroVazamentoPanoramico, format: 'webp', width: 2400 \}\)/,
  ]) assert.match(source, pattern);
  assert.doesNotMatch(source, /<main\b/);
});

test("reforma preserves actual controlled copy without inventing evidence", async () => {
  const source = await read("src/pages/lp/reforma.astro");
  const visibleText = normalizedControlledRouteText(source);
  assert.equal(visibleText, EXPECTED_REFORMA_VISIBLE_TEXT);
  assert.equal(sha(visibleText), EXPECTED_REFORMA_VISIBLE_TEXT_SHA);
  assert.doesNotMatch(visibleText, /Antes\/depois|before|after|carousel|gallery/i);
  assert.doesNotMatch(source, /text-piscina|color-piscina|bg-piscina/);
});

test("reforma preserves metadata, conversion, tracking, providers, and image delivery", async () => {
  const source = await read("src/pages/lp/reforma.astro");
  for (const pattern of [
    /title="Reforma de Piscinas — Royal Splash"/,
    /description="Sua piscina perdeu o brilho\? Revitalizamos com novos revestimentos e automação, com acabamento definido em contrato\."/,
    /robots="noindex, nofollow"/,
    /<GTMHead slot="head"/,
    /<GTMBody slot="body-start"/,
    /<BriefingGuiado slug="reforma" \/>/,
    /<BotaoWhatsapp rotulo="Falar no WhatsApp" slot="body-end"/,
    /href="#orcamento"[^>]*>Falar com um especialista<\/a>/,
    /import servicoReforma from '\.\.\/\.\.\/assets\/servico-reforma\.jpg'/,
    /widths=\{\[390, 640, 768, 1024, 1280, 1536, 1792, 2400\]\}/,
    /sizes="\(min-width: 1180px\) 1140px, 100vw"/,
    /<LPHeader slot="header" visualMode="brand"/,
    /<LPFooter slot="footer" visualMode="escuro"/,
  ]) assert.match(source, pattern);
  assert.doesNotMatch(source, /<main\b|\bbg-marca\b|\bbg-marca-suave\b/);
});

test("corporativo preserves actual controlled copy without amplifying proof", async () => {
  const source = await read("src/pages/lp/corporativo.astro");
  const visibleText = normalizedControlledRouteText(source);
  assert.equal(visibleText, EXPECTED_CORPORATIVO_VISIBLE_TEXT);
  assert.equal(sha(visibleText), EXPECTED_CORPORATIVO_VISIBLE_TEXT_SHA);
  assert.doesNotMatch(source.split("Não anunciamos prazos, garantias absolutas ou parcelamentos que não estejam validados para o seu caso concreto.").join(""), /cliente|case study|estudo de caso|portfolio|portfólio|certificad|garantia|SLA|before|after|antes\/depois/i);
  assert.doesNotMatch(source, /text-piscina|color-piscina|bg-piscina|bg-marca|bg-marca-suave/);
});

test("corporativo preserves metadata, conversion, integrations, and responsive editorial media", async () => {
  const source = await read("src/pages/lp/corporativo.astro");
  for (const pattern of [
    /import LandingLayout from '\.\.\/\.\.\/layouts\/LandingLayout\.astro'/,
    /title="Soluções Corporativas em Piscinas — Royal Splash"/,
    /description="Piscinas olímpicas, áreas de lazer para hotéis e manutenção expressa\. Soluções para hotéis, resorts, clubes e academias\."/,
    /robots="noindex, nofollow"/,
    /visualMode="brand"/,
    /<GTMHead slot="head"/,
    /<GTMBody slot="body-start"/,
    /<LPHeader slot="header" visualMode="brand"/,
    /<LPFooter slot="footer" visualMode="escuro"/,
    /<BriefingGuiado slug="corporativo" \/>/,
    /<BotaoWhatsapp rotulo="Falar no WhatsApp" slot="body-end"/,
    // RS-02.12: "WhatsApp" abre conversa; os links pedem solicitação e levam ao briefing.
    /<button type="button" class="[^"]*\babrir-whatsapp-modal\b">WhatsApp<\/button>/,
    /href="#orcamento"[^>]*>Solicitar orçamento<\/a>/,
    /href="#orcamento"[^>]*>Falar com nossa equipe<\/a>/,
    /<link slot="head" rel="icon" type="image\/x-icon" href="\/favicon\.ico"/,
    /import corpOlimpica from '\.\.\/\.\.\/assets\/corp-olimpica\.jpg'/,
    /import corpHotel from '\.\.\/\.\.\/assets\/corp-hotel\.jpg'/,
    /import corpManutencao from '\.\.\/\.\.\/assets\/corp-manutencao\.jpg'/,
    // P0 visual curation: corp-revestimento retired (implausible diver).
    /import corpRevestimento from '\.\.\/\.\.\/assets\/corp-piscina-condominio\.jpg'/,
    /src=\{corpHotel\} alt="Área de lazer corporativa" widths=\{\[390, 640, 768, 1024, 1280, 1536, 1792, 2400\]\} sizes="\(min-width: 1180px\) 1140px, 100vw" priority/,
  ]) assert.match(source, pattern);
  for (const pattern of [
    /<GaleriaZoom colunas="lpe-galeria" [^\n]*imagens=\{\[/,
    /\{ src: corpOlimpica, alt: 'Piscinas Olímpicas e Complexos Aquáticos', legenda: '[^']+' \}/,
    /\{ src: corpHotel, alt: 'Áreas de Lazer para Hotéis e Resorts', legenda: '[^']+' \}/,
    /\{ src: corpRevestimento, alt: 'Manutenção de rejunte em piscina de condomínio', legenda: '[^']+' \}/,
    /\{ src: corpManutencao, alt: 'Manutenção Expressa', legenda: '[^']+' \}/,
  ]) assert.match(source, pattern);
  assert.doesNotMatch(source, /<main\b/);
});

test("shared production, protected routes, and P2E surfaces retain frozen fingerprints", async () => {
  for (const [file, fingerprint] of Object.entries(protectedFingerprints)) {
    assert.equal(sha(await read(file)), fingerprint, `${file} drifted`);
  }
});
