export const prerender = false;

import type { APIRoute } from "astro";

// Rota encerrada (RS-02.14-M1): gravava contatos sem autorização e sem controle de repetição.
// Não lê, não registra e não grava o conteúdo recebido. O fluxo atual é /api/site-lead.
export const ALL: APIRoute = () =>
  new Response(
    JSON.stringify({ error: "Este formulário foi desativado. Use https://www.royalsplash.com.br/inicie-seu-projeto" }),
    { status: 410, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } },
  );
