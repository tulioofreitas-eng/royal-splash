import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const ROOT = process.cwd();
const read = (file) => readFile(path.join(ROOT, file), "utf8");
const sha = (value) => createHash("sha256").update(value).digest("hex");
const EXPECTED_FAQ = [
  ["Qual o tamanho ideal de piscina para meu terreno?", "Depende das dimensões disponíveis, da circulação, da quantidade de usuários e do uso pretendido. Avaliamos essas condições para propor dimensões e configurações adequadas."],
  ["Como tornar a piscina mais segura para crianças?", "O projeto considera profundidades, acessos, bordas e outras medidas de segurança aplicáveis. Recursos complementares podem ser avaliados conforme a necessidade, sem substituir a supervisão de adultos."],
  ["Uma piscina exige muita manutenção?", "A frequência e o trabalho dependem do uso, do sistema de filtragem, do tratamento da água e das condições do ambiente. O dimensionamento adequado e soluções de automação podem facilitar a rotina."],
  ["A Royal Splash também executa o entorno da piscina?", "Sim. Podemos integrar deck, paisagismo, circulação e área gourmet ao projeto, conforme o escopo contratado."],
  ["Como funciona o desenvolvimento de um projeto de piscina?", "O projeto parte do espaço, das necessidades de uso e dos recursos desejados, do conceito à planta executiva."],
  ["É possível reformar ou modernizar uma piscina existente?", "Sim. A piscina existente pode ser avaliada para integrar recursos como iluminação, aquecimento, automação e tratamento."],
  ["Quais recursos podem ser integrados ao projeto?", "Borda infinita, prainha, iluminação, aquecimento, automação e tratamento podem compor o projeto conforme o contexto."],
  ["Como solicitar uma avaliação e orçamento?", "Preencha o formulário desta página para compartilhar seu contexto e receber o contato da equipe Royal Splash."],
];

function normalizedControlledRouteText(source) {
  let template = source.replace(/^---[\s\S]*?---\s*/, "").replace(/<style\b[\s\S]*?<\/style>/g, "");
  const title = template.match(/<LandingLayout\b[^>]*\btitle="([^"]+)"/)?.[1];
  assert.ok(title, "LandingLayout title must remain extractable");
  const faq = template.match(/\{\[\s*\{ pergunta:([\s\S]*?)\]\.map\(\(item\) => \([\s\S]*?\)\)\}/);
  assert.ok(faq, "Piscinas FAQ must remain a route-local mapped disclosure");
  const pairs = [...faq[0].matchAll(/\{ pergunta: '([^']+)', resposta: '([^']+)' \}/g)];
  assert.equal(pairs.length, EXPECTED_FAQ.length, "Piscinas must expose exactly the Founder-approved FAQ entries");
  template = template.replace(faq[0], pairs.flatMap((match) => [match[1], match[2]]).join(" "));
  const body = template
    .replace(/<LPFooter\b[^>]*\/>/g, " ")
    .replace(/<BotaoWhatsapp\b[^>]*\/>/g, " ")
    .replace(/<span\b[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/span>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return `${title} ${body}`;
}

const sharedProductionFingerprints = {
  "src/layouts/LandingLayout.astro": "2e657686fe4de1e6daa9ba963ffa76e8813ecdc9d395f7d888e964fc2ef0b4fb",
  "src/components/LPHeader.astro": "2c34178a5be4199471d5c8b071ce0368da1d7f075a8abc7a4736ce83cf152171",
  "src/components/LPFooter.astro": "4d67b1db7e6d246e3d031f6086218d971efc03ec90f23d7cf6b1cb3d5d408749",
  "src/components/FormularioGHL.astro": "2fb923c34600558a8d03bad47a446b18ea7b274919630fc1924ef2c116933e17",
  "src/components/BotaoWhatsapp.astro": "4e2b8db201fd41d56f70e9fb187eb27a7e6835949fc66d7092f943bed6f7c584",
  "src/components/GTMHead.astro": "185bd5e9defe59a60056e2a52661a6761deac4d24c5949d8034feec3e79765d1",
  "src/components/GTMBody.astro": "2058af65086794bdbc805d784ac1eeecf954004b7fce89dd466c4d9f16d9fb30",
  "src/styles/site-brand.css": "bdf56bcc5fcc3efb7dad7cda3a62bcc391963149e92f1c060a065207b1635090",
  "src/styles/site-primitives.css": "904be08e1f769ee5d1defa3bd0e041982355a6efdbec154672a68231c3c3a9ee",
  "src/styles/global.css": "25a3bef8e20689038a0881fe3946a124e5e71cd7eed113ac0a3832bae4b0f3b7",
  "src/pages/api/whatsapp-click.ts": "10a9a554782378c946cf795dc915647d242c83d9119115afd9f4e397d2e10970",
};

test("Piscinas is the explicit WP4 Landing Brand consumer", async () => {
  const source = await read("src/pages/lp/piscinas.astro");
  for (const pattern of [
    /import LandingLayout from '\.\.\/\.\.\/layouts\/LandingLayout\.astro'/,
    /visualMode="brand"/,
    /bodyClass="site-brand-lp-piscinas site-primitive-page lp-escuro"/,
    /<LPHeader slot="header" visualMode="brand"/,
    /<LPFooter slot="footer" visualMode="escuro"/,
  ]) assert.match(source, pattern);
  assert.doesNotMatch(source, /<main\b|\b(?:text|bg|color)-(?:piscina|marca|marca-suave|ouro)\b|--color-|Poppins|#[0-9a-f]{3,8}\b|gradient|glow|metallic/i);
});

test("Piscinas contains exactly the Founder-approved FAQ copy", async () => {
  const source = await read("src/pages/lp/piscinas.astro");
  const faq = source.match(/\{\[\s*\{ pergunta:([\s\S]*?)\]\.map\(\(item\) => \([\s\S]*?\)\)\}/);
  assert.ok(faq);
  const pairs = [...faq[0].matchAll(/\{ pergunta: '([^']+)', resposta: '([^']+)' \}/g)].map((match) => [match[1], match[2]]);
  assert.deepEqual(pairs, EXPECTED_FAQ);
  assert.doesNotMatch(source, /<a\b[^>]*(?:wa\.me|WhatsApp)/i);
});

// RS-02.12: a página usa o briefing por cliques; o formulário antigo fica no código até a limpeza.
test("Piscinas records through the guided briefing without legacy lead egress", async () => {
  const [source, form, composer] = await Promise.all([
    read("src/pages/lp/piscinas.astro"),
    read("src/components/lp/PiscinasWhatsAppForm.astro"),
    read("src/utils/whatsapp-composer.ts"),
  ]);
  assert.match(source, /<BriefingGuiado slug="piscinas" \/>/);
  assert.doesNotMatch(source, /PiscinasWhatsAppForm/);
  assert.doesNotMatch(source, /FormularioGHL|StarterFunnels|starterfunnels|getCurrentEnvironmentContract/);
  assert.match(form, /data-piscinas-whatsapp-form/);
  assert.match(form, /name="nome"[^>]*required/);
  assert.match(form, /name="escala"/);
  assert.match(form, /name="prazo"/);
  assert.match(form, /name="consentimento"[^>]*required/);
  assert.match(form, /href="\/politica-de-privacidade"/);
  assert.match(form, /site:whatsapp-handoff-initiated/);
  assert.match(form, /componentRef: "lp_piscinas_whatsapp_form"/);
  assert.doesNotMatch(form, /fetch\(|\/api\/lead|\/obrigado|location\.(?:href|assign|replace)/);
  assert.match(composer, /composePiscinasProjectMessage/);
  assert.match(composer, /buildPiscinasWhatsAppUrl/);
  assert.match(composer, /ROYAL_WHATSAPP_NUMBER/);
});

test("Piscinas preserves metadata, conversion, integrations, and hero delivery", async () => {
  const source = await read("src/pages/lp/piscinas.astro");
  for (const pattern of [
    /title="Construção de Piscinas de Alto Padrão — Royal Splash"/,
    /description="Projeto e construção de piscinas personalizadas, borda infinita, iluminação LED e automação completa\."/,
    /robots="noindex, nofollow"/,
    /<link slot="head" rel="icon" type="image\/x-icon" href="\/favicon\.ico"/,
    /<GTMHead slot="head"/,
    /<GTMBody slot="body-start"/,
    /<BriefingGuiado slug="piscinas" \/>/,
    /<BotaoWhatsapp rotulo="Falar no WhatsApp" slot="body-end"/,
    // RS-02.12: "WhatsApp" abre conversa; os links pedem solicitação e levam ao briefing.
    /<button type="button" class="[^"]*\babrir-whatsapp-modal\b">WhatsApp<\/button>/,
    /<section id="orcamento"/,
    /href="#orcamento"[^>]*>Solicitar orçamento exclusivo<\/a>/,
    /href="#orcamento"[^>]*>Falar com um especialista<\/a>/,
    // P0 visual curation: obra-2 retired; hero is an illustrative render.
    /import obra2 from '\.\.\/\.\.\/assets\/obra-7\.jpg'/,
    /src=\{obra2\} alt="Piscina com borda infinita em residência" widths=\{\[390, 640, 768, 1024, 1280, 1536, 1792, 2400\]\} sizes="\(min-width: 821px\) 900px, 120vw" priority/,
  ]) assert.match(source, pattern);
  assert.equal((source.match(/href="#orcamento"/g) ?? []).length, 2);
});

test("WP4 changes no shared production capability", async () => {
  for (const [file, fingerprint] of Object.entries(sharedProductionFingerprints)) {
    assert.equal(sha(await read(file)), fingerprint, `${file} drifted`);
  }
});
