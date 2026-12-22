/**
 * RS-02.7 — navegação única do site. Menu superior (desktop e mobile, em todas as páginas,
 * inclusive a home) e rodapé leem esta lista: mesmo rótulo, mesma página de destino.
 * As seções-resumo da home continuam existindo, mas não competem com as páginas internas.
 */
export const paginasDoSite = [
  { href: "/servicos", label: "Residencial" },
  { href: "/corporativo", label: "Corporativo / Institucional" },
  { href: "/metodo-royal", label: "Método Royal" },
  { href: "/sobre", label: "A Royal" },
  { href: "/contato", label: "Contato" },
] as const;

/** Ação principal, sempre a última do menu; no menu leva os atributos de analytics do CTA. */
export const inicieSeuProjeto = { href: "/inicie-seu-projeto", label: "Inicie seu projeto" } as const;
