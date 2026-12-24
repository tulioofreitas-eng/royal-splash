# Registro de versões da Política de Privacidade

Código, data e versões aceitas ficam em `src/privacy/policy.ts`. Cada página envia, com o aceite, a versão que mostrou.

- Texto publicado mudou: novo código, nunca reutilizado, e nova linha aqui.
- `tests/rs02/rs02-14-m4-m5.test.mjs` reprova se o texto mudar sem atualizar a impressão digital.
- Enquanto a `r2` não for publicada, o texto e a data ainda podem ser ajustados sob o mesmo código.
- Para ler uma versão antiga: `git show <commit>:src/pages/politica-de-privacidade.astro`.

## `royal-privacy-r2`
- **Situação:** somente em Preview. Não publicada.
- **Data do texto:** 24/12/2026. Trocar pela data da publicação, em um só lugar, quando ela for autorizada.
- **Impressão digital do texto (SHA-256):** `5cb70073cdaa8bc17a76ab4793359c2e0eff605b188de1b5c71e951aadce5e6e`

### Fora do texto até haver dado ou responsável
| Nº | O que falta |
|---|---|
| C1 | Data da publicação |
| C2 | CNPJ e endereço |
| C3 | Encarregado e ato de indicação |
| C4 | País, finalidade, duração e mecanismo de transferência de cada fornecedor; confirmação do Resend em produção |
| C5 | Empresa que mantém o sistema interno e contrato |
| C6 | Se existem contatos antigos e qual o destino |
| C7 | Declaração sobre envio de ofertas |
| C8 | Lista real de acessos ao sistema interno |
| Rotinas | Prazos de 12 meses, resposta em 15 dias com conferência de identidade, descarte de fotos e aviso direto ao titular |

## Versões anteriores, todas com o código `royal-privacy-r1`
| Nº | Data no código | Commit | “Versão atual” na página | Início do SHA-256 do arquivo |
|---|---|---|---|---|
| 1 | 03/09/2026 | `d2cb3b1` | 2026-09-01 | `52e1ca82426ad446` |
| 2 | 05/09/2026 | `b5d029f` | 2026-09-05 | `cbece0146e69f20c` |
| 3 | 09/09/2026 | `a51187a` | 2026-09-09 | `a50d0df7c135049d` |
| 4 | 11/09/2026 | `d729fed` | 2026-09-09 | `4d0b5660d4267a6f` |
| 5 | 11/09/2026 | `4461a5f` | 2026-09-09 | `2eec463bc171ad50` |
| 6 | 11/09/2026 | `5f4dc17` | 2026-09-11 | `6f957a16692b643b` |
| 7 | 11/09/2026 | `64c9554` | 2026-09-11 | `06bc338adab899d8` |
| 8 | 26/09/2026 | `ee4f009` | 2026-09-25 | `b0872374bb12ec70` |

Datas do código não são datas de publicação. A versão 1 saiu e voltou em 04/09/2026. A versão lida em um pedido antigo se descobre pela data do pedido e por esta tabela.
