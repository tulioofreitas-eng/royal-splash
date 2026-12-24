import { ROYAL_PRIVACY_R1 } from "../domains/leads/contracts.ts";

/**
 * RS-02.14-M4 — fonte única da versão da Política: página, formulários e servidor.
 *
 * Mudou o texto depois de publicado? Novo código, nunca reutilizado, e nova linha
 * em docs/politica/REGISTRO.md. Um teste guarda a impressão digital do texto.
 */
export const PRIVACY_POLICY = {
  ref: "royal-privacy-r2",
  updatedAt: "2026-12-24",
  updatedLabel: "24 de dezembro de 2026",
} as const;

/** Cada página envia a versão que mostrou; o servidor só aceita estas. */
export const ACCEPTED_POLICY_REFS: readonly string[] = [ROYAL_PRIVACY_R1, PRIVACY_POLICY.ref];

export const POLICY_CHANGED_MESSAGE =
  "A Política de Privacidade foi atualizada. Recarregue a página para ler a versão atual e enviar de novo.";
