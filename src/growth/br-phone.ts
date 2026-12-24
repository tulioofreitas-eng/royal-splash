/**
 * RS-02.14-M3 — telefone brasileiro com DDD, em um só formato.
 *
 * Usado pela janela de WhatsApp, pelo briefing das LPs, pelo "Inicie seu Projeto"
 * e pelo servidor (/api/site-lead). O formato único evita que o mesmo número, com
 * e sem +55, vire duas solicitações.
 */
const AREA_CODES = new Set(
  ("11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 " +
    "51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 " +
    "91 92 93 94 95 96 97 98 99").split(" "),
);

/** "(DD) número" para celular (9 + 8 dígitos) ou fixo (2 a 5 + 7 dígitos); null se inválido. */
export function normalizeBrPhone(value: string): string | null {
  const typed = value.trim();
  if (!/^[0-9+().\s-]+$/.test(typed)) return null;

  const digits = typed
    .replace(/\D/g, "")
    .replace(/^00/, "")
    .replace(/^55(?=0?\d{10,11}$)/, "")
    .replace(/^0(?=\d{10,11}$)/, "");
  const area = digits.slice(0, 2);
  const number = digits.slice(2);

  if (!AREA_CODES.has(area)) return null;
  if (!/^(?:9\d{8}|[2-5]\d{7})$/.test(number) || /^(\d)\1+$/.test(number)) return null;
  return `(${area}) ${number.slice(0, -4)}-${number.slice(-4)}`;
}
