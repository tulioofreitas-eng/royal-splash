/**
 * SEO-FIX-01 — dados estruturados (só a camada de máquina).
 * Nome, telefone e endereço são os públicos no Perfil do Google.
 * O FAQPage é lido do HTML da própria página, para nunca divergir do texto visível.
 */
import { ROYAL_CANONICAL_ORIGIN, royalPublicPath } from "./royal-policy.ts";

const EMPRESA_ID = `${ROYAL_CANONICAL_ORIGIN}/#empresa`;

export const ROYAL_EMPRESA = {
  // GeneralContractor é o subtipo de LocalBusiness mais próximo; não há um de piscinas.
  "@type": ["Organization", "GeneralContractor"],
  "@id": EMPRESA_ID,
  name: "Royal Splash Piscinas",
  alternateName: "Royal Splash",
  url: `${ROYAL_CANONICAL_ORIGIN}/`,
  logo: `${ROYAL_CANONICAL_ORIGIN}/logo.png`,
  image: `${ROYAL_CANONICAL_ORIGIN}/logo.png`,
  telephone: "+55 21 99232-2157",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Rua Visconde de Pirajá, 414, sala 718, Ipanema",
    addressLocality: "Rio de Janeiro",
    addressRegion: "RJ",
    postalCode: "22410-905",
    addressCountry: "BR",
  },
  sameAs: [
    "https://www.instagram.com/royalsplash.br",
    "https://www.facebook.com/royalsplash.br",
    "https://www.tiktok.com/@royalsplash.br",
    "https://www.youtube.com/@RoyalSplashBR",
  ],
} as const;

/** As seis especialidades apresentadas na Home e em /servicos. */
const PRINCIPAIS = [
  "Projeto e construção de piscinas",
  "Sauna e spa",
  "Áreas de lazer",
  "Reforma de piscinas",
  "Investigação e reparo de vazamentos em piscinas",
  "Recuperação e pintura de piscinas de fibra",
];
const [PISCINAS, SAUNA, LAZER, REFORMA, VAZAMENTO, FIBRA] = PRINCIPAIS;

const SERVICOS: Record<string, string[]> = {
  "/": PRINCIPAIS,
  "/servicos": PRINCIPAIS,
  "/corporativo": PRINCIPAIS,
  "/lp/corporativo": ["Soluções corporativas em piscinas"],
  "/lp/piscinas": [PISCINAS],
  "/lp/piscinas-rj": [PISCINAS],
  "/lp/sauna": [SAUNA],
  "/lp/lazer": [LAZER],
  "/lp/reforma": [REFORMA],
  "/lp/reforma-rj": [REFORMA],
  "/lp/vazamento": [VAZAMENTO],
  "/lp/vazamento-rj": [VAZAMENTO],
  "/lp/fibra": [FIBRA],
  "/lp/fibra-rj": [FIBRA],
  "/lp/reparo-subaquatico": ["Reparo subaquático de piscinas"],
  "/lp/troca-subaquatica": ["Troca subaquática de revestimento"],
};

const ENTIDADES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function texto(html: string): string {
  return html
    .replace(/<\/(p|li|div)>|<br\s*\/?>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (inteiro, e: string) =>
      e[0] === "#"
        ? String.fromCodePoint(Number(e[1] === "x" || e[1] === "X" ? `0${e.slice(1)}` : e.slice(1)))
        : ENTIDADES[e] ?? inteiro)
    .replace(/\s+/g, " ")
    .trim();
}

export function perguntasDoHtml(html: string): Array<[string, string]> {
  const blocos = html.matchAll(
    /<details\b[^>]*\blpe-pergunta\b[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g,
  );
  return [...blocos].map(([, pergunta, resposta]) => [texto(pergunta), texto(resposta)]);
}

const grafo = (nos: object[]) =>
  JSON.stringify({ "@context": "https://schema.org", "@graph": nos }).replace(/</g, "\\u003c");

const urlDe = (path: string | undefined) => `${ROYAL_CANONICAL_ORIGIN}${path ?? "/"}`;

/** Empresa e serviços da rota, pronto para um <script type="application/ld+json">. */
export function royalSchemaJson(pathname: string): string {
  const path = royalPublicPath(pathname);
  const servicos = (path ? SERVICOS[path] ?? [] : []).map((nome) => ({
    "@type": "Service",
    name: nome,
    serviceType: nome,
    url: urlDe(path),
    provider: { "@id": EMPRESA_ID },
  }));
  return grafo([ROYAL_EMPRESA, ...servicos]);
}

/** FAQPage das perguntas presentes no HTML; vazio quando a página não tem FAQ. */
export function royalFaqJson(pathname: string, html: string): string {
  const perguntas = perguntasDoHtml(html);
  return perguntas.length
    ? grafo([{
      "@type": "FAQPage",
      url: urlDe(royalPublicPath(pathname)),
      mainEntity: perguntas.map(([name, resposta]) => ({
        "@type": "Question",
        name,
        acceptedAnswer: { "@type": "Answer", text: resposta },
      })),
    }])
    : "";
}
