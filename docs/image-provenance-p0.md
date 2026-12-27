# Registro de origem das imagens — Royal Splash (Sprint P0, preview)

Gerado em 2026-12-17 a partir dos arquivos do repositório (metadados XMP/EXIF lidos com sharp) e das referências no código de `src/` (comentários e `src/held-routes` ignorados).

## Regras aplicadas (decisão do Marco)

- Trabalho do zero, sem material de outras empresas.
- Imagem gerada é **ilustrativa**: nunca prova, case ou foto de obra executada.
- Rótulos de prova ("projetos realizados", "antes e depois", "fotografia de projetos", acervo) retirados enquanto não houver original de câmera com autorização.

## Resultado

- Arquivos de imagem/vídeo no repositório: 63; referenciados no site do preview: 44.
- Com EXIF de câmera (marca/modelo): **0**.
- **Prova real autorizada: 0.** Nenhuma imagem do site pode ser apresentada como obra executada.
- Imagens novas geradas: **2** (P0.1), todas com marcador IPTC `trainedAlgorithmicMedia`, rotuladas e descritas como ilustração. Os demais encaixes seguem em *Briefs de geração*.

## Categorias

| Categoria | Significado |
|---|---|
| `atual mantida (ilustrativa)` | imagem que já estava no site, sem cara de IA evidente, mantida e rotulada como ilustrativa |
| `atual mantida (marca)` | logotipo/ícone |
| `retirada` | deixou de ser exibida no preview (arquivo preservado no repositório) |
| `restaurada (em uso)` | tinha sido retirada e voltou ao site por decisão de Marco; continua ilustrativa e nunca prova |
| `gerada ilustrativa (nova)` | gerada na P0.1 para um encaixe, sempre ilustrativa e nunca prova |
| `prova real autorizada` | nenhuma — exige original de câmera + autorização |

## Inventário
| `src/assets/corp-piscina-condominio.jpg` | 220 | IPTC trainedAlgorithmicMedia | gerada ilustrativa (nova) | src/pages/lp/corporativo.astro — Piscina de condomínio esvaziada, com manutenção de rejunte e fita de isolamento. Gerada, ilustrativa; substitui processo-impermeabilizacao em /lp/corporativo. |
| `src/assets/sobre-borda-piscina.jpg` | 188 | IPTC trainedAlgorithmicMedia | retirada | — — Borda de piscina residencial com ferramentas de acabamento. Gerada, ilustrativa; saiu de /sobre na RS-02.14-C4 (antes `gerada ilustrativa (nova)`), ver RS-02.14-C5 |

| Arquivo | KB | Metadado de origem | Categoria | Onde aparece |
|---|---:|---|---|---|
| `src/assets/corp-hotel.jpg` | 6972 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro, src/pages/lp/corporativo.astro |
| `src/assets/corp-manutencao.jpg` | 7050 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro, src/pages/lp/corporativo.astro |
| `src/assets/corp-olimpica.jpg` | 7017 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro, src/pages/lp/corporativo.astro |
| `src/assets/corp-revestimento.jpg` | 6104 | IPTC trainedAlgorithmicMedia | retirada | — — mergulhador assentando revestimento sem luvas (implausível) |
| `src/assets/fibra-antes.jpg` | 2062 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/fibra-rj.astro, src/pages/lp/fibra.astro |
| `src/assets/fibra-aplicacao.jpg` | 1605 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/fibra-rj.astro, src/pages/lp/fibra.astro |
| `src/assets/fibra-depois.jpg` | 2055 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/fibra-rj.astro, src/pages/lp/fibra.astro |
| `src/assets/fibra-detalhe.jpg` | 2155 | IPTC trainedAlgorithmicMedia | retirada | — — duplicada da galeria de fibra |
| `src/assets/home-hero-r2-poster.jpg` | 105 | sem marcador | retirada | — RS-02.4: substituído pelo hero r3 |
| `src/assets/home-hero-r2.mp4` | 3282 | n/a | retirada | — RS-02.4: substituído pelo hero r3 |
| `src/assets/lazer-deck.jpg` | 2178 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/lazer.astro |
| `src/assets/lazer-geral.jpg` | 1942 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro, src/pages/lp/lazer.astro |
| `src/assets/lazer-gourmet.jpg` | 2060 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/lazer.astro |
| `src/assets/lazer-noturno.jpg` | 1934 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/lazer.astro |
| `src/assets/metodo-process-entendimento.png` | 443 | sem marcador | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro, src/pages/metodo-royal.astro |
| `src/assets/metodo-process-entrega.png` | 362 | sem marcador | atual mantida (ilustrativa) | src/pages/metodo-royal.astro |
| `src/assets/metodo-process-escopo.png` | 343 | sem marcador | atual mantida (ilustrativa) | src/pages/metodo-royal.astro |
| `src/assets/metodo-process-obra-supervisionada.png` | 423 | sem marcador | atual mantida (ilustrativa) | src/pages/metodo-royal.astro |
| `src/assets/obra-1.jpg` | 6769 | IPTC trainedAlgorithmicMedia | retirada | — — gerada, era usada como prova de obra em /lp/piscinas |
| `src/assets/obra-2.jpg` | 6570 | IPTC trainedAlgorithmicMedia | retirada | — — gerada; deixou de ser poster do vídeo (6,5 MB) — poster agora é frame do próprio vídeo |
| `src/assets/obra-3.jpg` | 8253 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/piscinas-rj.astro, src/pages/lp/piscinas.astro |
| `src/assets/obra-4.jpg` | 9267 | IPTC trainedAlgorithmicMedia | retirada | — — gerada, era usada como prova de obra em /lp/piscinas |
| `src/assets/obra-5.jpg` | 7309 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/obra-6.jpg` | 8773 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/obra-7.jpg` | 6950 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/piscinas-rj.astro, src/pages/lp/piscinas.astro |
| `src/assets/obra-8.jpg` | 6195 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/processo-acabamento.jpg` | 1677 | IPTC trainedAlgorithmicMedia | fora de uso | — — substituída por imagem ilustrativa nova (P0.1) |
| `src/assets/processo-concretagem.jpg` | 9425 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/processo-escavacao.jpg` | 9183 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/processo-estrutura.jpg` | 9256 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/piscinas-rj.astro, src/pages/lp/piscinas.astro |
| `src/assets/processo-gourmet.jpg` | 5199 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/processo-impermeabilizacao.jpg` | 2288 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro, src/pages/lp/piscinas-rj.astro, src/pages/lp/piscinas.astro |
| `src/assets/reforma-antes.jpg` | 2236 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/reforma-rj.astro, src/pages/lp/reforma.astro |
| `src/assets/reforma-aplicacao.jpg` | 1791 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/reforma-rj.astro, src/pages/lp/reforma.astro |
| `src/assets/reforma-depois.jpg` | 1886 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/reforma-rj.astro, src/pages/lp/reforma.astro |
| `src/assets/reforma-remocao.jpg` | 1996 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/reforma-rj.astro, src/pages/lp/reforma.astro |
| `src/assets/reparo-subaquatico-hero.png` | 2098 | sem marcador | atual mantida (ilustrativa) | src/pages/lp/reparo-subaquatico.astro |
| `src/assets/residential-process-delivery.png` | 379 | sem marcador | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro |
| `src/assets/residential-process-scope.png` | 386 | sem marcador | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro |
| `src/assets/residential-process-understanding.png` | 518 | sem marcador | retirada | — — reunião encenada de quatro pessoas |
| `src/assets/residential-process-work.png` | 1419 | sem marcador | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro |
| `src/assets/sauna-aquecedor.jpg` | 1682 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/sauna.astro |
| `src/assets/sauna-espaco-integrado.jpg` | 2038 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/sauna.astro |
| `src/assets/sauna-interior.jpg` | 1812 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/sauna.astro |
| `src/assets/sauna-spa.jpg` | 2084 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/sauna.astro |
| `src/assets/servico-fibra.jpg` | 10553 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/servico-lazer.jpg` | 7437 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro, src/pages/lp/lazer.astro |
| `src/assets/servico-piscina.jpg` | 7437 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/servico-reforma.jpg` | 7143 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro, src/pages/lp/reforma-rj.astro, src/pages/lp/reforma.astro |
| `src/assets/servico-sauna.jpg` | 6618 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/sauna.astro |
| `src/assets/servico-vazamento.jpg` | 8487 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/sobre-equipe.jpg` | 6344 | IPTC trainedAlgorithmicMedia | restaurada (em uso) | src/pages/sobre.astro — Imagem ilustrativa, gerada por IA; não retrata funcionários, obras ou clientes reais. Restaurada por decisão de Marco (2026-12-23); antes `retirada`, ver RS-02.14-C5 |
| `src/assets/vazamento-hero-panoramico.png` | 6924 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/vazamento-rj.astro, src/pages/lp/vazamento.astro |
| `src/assets/vazamento-inspecao-localizada.png` | 1896 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro, src/pages/lp/vazamento-rj.astro, src/pages/lp/vazamento.astro |
| `src/assets/vazamento-investigacao-original.png` | 482 | sem marcador | atual mantida (ilustrativa) | src/pages/lp/vazamento-rj.astro, src/pages/lp/vazamento.astro |
| `src/assets/vazamento-reparo-localizado.png` | 1961 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/vazamento-rj.astro, src/pages/lp/vazamento.astro |
| `src/assets/vazamento-reparo-original.png` | 246 | sem marcador | atual mantida (ilustrativa) | src/pages/lp/vazamento-rj.astro, src/pages/lp/vazamento.astro |
| `src/assets/vazamento-reparo.jpg` | 2181 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/vazamento-teste-pressao.png` | 1653 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/vazamento-rj.astro, src/pages/lp/vazamento.astro |
| `public/apple-touch-icon.png` | 23 | sem marcador | atual mantida (marca) | obrigado.astro |
| `public/logo.png` | 124 | sem marcador | atual mantida (marca) | Header.astro, LPHeader.astro |
| `public/web-app-manifest-192x192.png` | 26 | sem marcador | fora de uso | — — não referenciada já em produção |
| `public/web-app-manifest-512x512.png` | 138 | sem marcador | fora de uso | — — não referenciada já em produção |

## Briefs de geração (encaixes que ficaram com imagem reaproveitada)

Regras comuns: fotorrealista, luz natural plausível, contexto residencial ou condominial brasileiro (RJ). Sem logotipos, sem texto legível e sem rosto como protagonista. EPI coerente com a etapa (nada de capacete em ambiente acabado, nada de mãos nuas em trabalho subaquático). Nenhuma marca de terceiros. Manter o marcador IPTC de mídia gerada e publicar sempre com o rótulo "Imagem ilustrativa".

| Encaixe | Hoje no preview | Brief |
|---|---|---|
| `/sobre` — imagem institucional | `processo-acabamento.jpg` | Borda de piscina residencial recém-rejuntada, ferramentas de acabamento apoiadas ao lado e água ainda baixa. Sem pessoas. O ideal é uma **foto real da equipe com autorização**. |
| `/lp/piscinas` e `/lp/piscinas-rj` — galeria | `processo-estrutura`, `processo-impermeabilizacao`, `obra-3`, `obra-7` | Sequência de 4 etapas de uma mesma obra (escavação, armadura, impermeabilização, revestimento) no mesmo quintal e no mesmo ângulo. |
| `/lp/corporativo` — revestimento | `processo-impermeabilizacao.jpg` | Piscina de condomínio esvaziada, com rejunte em manutenção, faixa de isolamento e trabalhador de costas com joelheira e luvas. |
| Home — "Escopos" | 4 imagens existentes com legenda de escopo | Pode ficar como está. Trocar só quando houver fotos reais autorizadas. |
| `/lp/fibra` e `/lp/fibra-rj` — "antes/depois" | par gerado, agora rotulado como "Etapas da restauração" | Só voltar a chamar de antes/depois com **par real de câmera e autorização do cliente**. |

> **Status P0.1:** os briefs de `/sobre` e `/lp/corporativo` foram atendidos com imagens geradas e ilustrativas (ver inventário). Persistem como brief: galeria de `/lp/piscinas*`, home "Escopos" e fibra "antes/depois".

## RS-02 — "Role. A piscina nasce." (2026-12-20)

Origem: `royal-scroll-transformacao-imagens.zip` (Muse), sha256 `36ec3105d50615ca4d1f977f36ec1f5056345d8bcaba83e1fa05b4bbede2b71a`, extraído em pasta nova e vazia. Cinco WebP sem EXIF/XMP/IPTC/ICC, sem pessoas, texto ou selo. Registro de câmera: as cinco coincidem pixel a pixel na mesma escala; a etapa 02 (1599×879) é o quadro das demais sem 6 px no topo, 8 px na base e 1 px à direita. Normalização sem distorção: recorte controlado de 01/03/04/05 para a área comum (x 0–1598, y 6–884); 02 sem alteração. Uso: `src/components/site/PiscinaNasce.astro` (home). `authorizedProof: false` — nunca obra executada, cliente ou prova.

| Arquivo | sha256 | Origem no zip | Tratamento |
|---|---|---|---|
| `src/assets/transformacao/royal-transformacao-01-escavacao.webp` | `b26d0a3f41adebdc87bc35ca0a4489ed89f0735d940ccbfafcf72d3a9f3f00a9` | `etapa-01-escavacao.webp` (`e64954c359fc499c75567d84bbdb0a1a7328cf40681df6918ca491f33de63b15`) | recorte controlado 1600×893 → 1599×879 (x 0–1598, y 6–884), sem reamostragem; WebP q86 |
| `src/assets/transformacao/royal-transformacao-02-estrutura.webp` | `f58c1e01e3a8795ecc6fc1a5716601b1f30a65f7b470f79f5d0fc8fd70cbc4d8` | `etapa-02-estrutura.webp` (`f58c1e01e3a8795ecc6fc1a5716601b1f30a65f7b470f79f5d0fc8fd70cbc4d8`) | sem alteração (bytes idênticos ao zip); define o quadro comum 1599×879. PVC marrom só na vala externa, nenhuma tubulação dentro da piscina (conferido em resolução original) |
| `src/assets/transformacao/royal-transformacao-03-impermeabilizacao.webp` | `349e409fa3da4d939310e4036d82669c753f4bb72fbe773572991cf952736f58` | `etapa-03-impermeabilizacao.webp` (`31e238a39d17dd26f27a861d91cf2e4189b941420c82d394bbaf9f54438410e8`) | recorte controlado 1600×893 → 1599×879 (x 0–1598, y 6–884), sem reamostragem; WebP q86 |
| `src/assets/transformacao/royal-transformacao-04-revestimento-borda.webp` | `07ccc80705942d63ad64759509b38451b6ca5b94423b03f99c386991ef47bb60` | `etapa-04-revestimento-borda.webp` (`cc7a63576497e6da1012e56810e8069a4cd2bb2c97eb4750d9a184bb252cde07`) | recorte controlado 1600×893 → 1599×879 (x 0–1598, y 6–884), sem reamostragem; WebP q86 |
| `src/assets/transformacao/royal-transformacao-05-agua-ambiente-pronto.webp` | `819f6632e635575b2a3d2ab2360771d19008304f27dbcb178d73049461b34f1e` | `etapa-05-agua-ambiente-pronto.webp` (`cf6ab6cc2d34ad57179cac9d27df5d7c7851772e8f7e109a86c9e0e492d1b985`) | recorte controlado 1600×893 → 1599×879 (x 0–1598, y 6–884), sem reamostragem; WebP q86 |

## RS-02.4 — home narrativa (2026-12-21)

Origem: `preview-royal-splash (1).html` (Muse, Downloads, 21/12 09:50), sha256 `67f337c4cf0534ba388d26af28b352826d441fa6929a38fedcb4b0b3fb417049`; dados embutidos extraídos em pasta nova e vazia. Todas tratadas como geradas: o vídeo traz a marca Veo no contêiner e a foto de "Quem projeta" traz C2PA `trainedAlgorithmicMedia`; as demais vieram sem metadados de origem. Nenhuma legenda pública afirma obra, cliente ou local reais. `authorizedProof: false` em todas. Imagens das cinco etapas do Role: as mesmas do RS-02 (a etapa 02 da referência é byte a byte igual).

| Arquivo | sha256 | Metadado de origem | Uso | Tratamento |
|---|---|---|---|---|
| `src/assets/home-hero-r3.mp4` | `f6729fb1cfe10576a01bddcb79621cd6e93d3744aa34c997ba1290b84db617b2` | Veo (marca no contêiner) | hero da home: água e cascata ao entardecer, cena distinta das cinco etapas do Role | reencodado H.264 1280×720, 2,2 Mbps (2 passadas), sem áudio, faststart; SSIM 0,964 frente ao original |
| `src/assets/home-hero-r3-poster.jpg` | `afb923ab3499362267b43893fcf4f1914f47fec7f47ce56b2ad9ada24e2a8a7a` | sem marcador | quadro do vídeo do hero (poster); servido em WebP 1280 q72 | sem alteração |
| `src/assets/home/residencial-manha.webp` | `e820ec9ee1f8526d0fd11d70c8995bb2d543c9a439b51c4a5e9d810739ac12f9` | sem marcador | Residencial — manhã | sem alteração |
| `src/assets/home/residencial-tarde.jpg` | `bb8d0ae9bf563b8ef79d01c09e6b8498ca5582df59f650e16867c0c5e3adb66f` | sem marcador | Residencial — tarde | sem alteração |
| `src/assets/home/residencial-noite.jpg` | `92b3c740ed946c9fc5d4d44fa10e62136467b75530b015cb4e9a57f6206827ae` | sem marcador | Residencial — noite | sem alteração |
| `src/assets/home/ponte-escala.jpg` | `45abe15b690a0ef3dca08bcb0bbd89919e13ea756f740380e8ce8a8a66c7b38b` | XMP com referência Veo | ponte Capacidades → Corporativo (decorativa, alt vazio), altura contida | sem alteração |
| `src/assets/home/corporativo-uso-coletivo.webp` | `399c44263ed94e14dae8bdd0ede1f8312f58c5cacfb73585f3489c5c70c2f940` | sem marcador | Corporativo / Institucional — piscina coberta de uso coletivo | sem alteração |
| `src/assets/home/quem-projeta.webp` | `2a673bdbe192252e90e9c9f6c2da60257d1ee1c61cb59ae5806b3ca46a37191c` (vigente; anterior `8b390cab726a7ca5801e7f24b4ee485ca26166298b6ebb6ba3bbdbd61e934c62`, ver RS-02.14-C5) | IPTC trainedAlgorithmicMedia (Meta) | A Royal (Quem projeta) — conferência da impermeabilização; polos com o logo Royal Splash. **Imagem ilustrativa, gerada por IA, utilizando a identidade visual e os uniformes da marca Royal Splash; não retrata funcionários, obras ou clientes reais.** Aceita por Marco na RS-02.14-C1; substitui a foto do RS-02.4 (`946e2419ea40b7fd91b6294cec201987fa3b147cecd3a4b9c07d6a52a1c05534`) | origem `a5ce259fdf155d917a5b056a37dce096520567d04aab63288d8178614c9f80c9`; recorte central 1600×1280, WebP q88 |
| `src/assets/home/passagem-entardecer.jpg` | `a2996cbf28d9b0de0049e87e34281bda8ae89ef276fd5353840bc34b5bb9e7ba` | sem marcador (Google no contêiner) | **retirada no RS-02.5** (repetia a cena da etapa 05 do Role); antes: passagem Quem projeta → Inicie, faixa baixa | sem alteração |

## RS-02.6 — pendência registrada (imagem da impermeabilização)

A substituição da imagem da impermeabilização foi **adiada por ordem** (RS-02.6, item 3): nada foi substituído nem gerado nesta etapa. Vale para a etapa 03 do Role na home (`src/assets/transformacao/royal-transformacao-03-impermeabilizacao.webp`) e para a foto de execução em `/corporativo` (`src/assets/processo-impermeabilizacao.jpg`). A troca fica para uma etapa posterior, depois do aceite visual do restante do site.

RS-02.6: `servico-lazer.jpg`, `servico-reforma.jpg` e `vazamento-inspecao-localizada.png` passam a ser usadas também em /servicos (SegmentContextPage), na mesma categoria das imagens que a página já usava (ilustrativas, sem valor de prova).

## RS-02.7 — poster vertical do hero no celular

`src/assets/home-hero-r3-poster-mobile.jpg` (`918d65ca5c880368105ec85a3713f43f17edf693b477311bfe6d9d797453c94b`): quadro aos 9 s do próprio `src/assets/home-hero-r3.mp4`, recorte 560×720, servido em WebP. Nenhuma imagem nova foi gerada; mesma categoria do clipe (sem valor de prova).

## RS-02.14-C3 — etapas 03 e 04 do Método Royal (2026-12-23)

Aceitas por Marco em 2026-12-23. Arquivos copiados sem conversão nem edição: na C3, o SHA-256 era o mesmo do original (mudou na C4, ver RS-02.14-C5).

| Arquivo | sha256 | Metadado de origem | Uso | Procedência |
|---|---|---|---|---|
| `src/assets/metodo-process-integracao.webp` | `6e0e8888d71d5852f977af737b1a308b1682fe5f77d5995bdd5e4a6d0c88a8ad` (vigente; anterior `5ae7a7d5f69ca38b6b18cb03a00e380976b12374e040cfc4f20d14b996ac5f48`, ver RS-02.14-C5) | IPTC trainedAlgorithmicMedia (Meta) | Método Royal, etapa 03 (Integrar): instalação da bomba e da tubulação em casa de máquinas; em `/metodo-royal` e `/servicos` | Imagem ilustrativa, gerada por IA, utilizando a identidade visual e os uniformes da marca Royal Splash; não retrata funcionários, obras ou clientes reais. |
| `src/assets/metodo-process-conducao.webp` | `1307cd5ef6e1e6910f4ebae63406feccab92f5024d9fc132098aafb78df0c469` (vigente; anterior `547308e9271f2917e7bfe6cd75401bb703455f94012f5c4060c1d14c09226287`, ver RS-02.14-C5) | IPTC trainedAlgorithmicMedia (Meta) | Método Royal, etapa 04 (Conduzir): conferência do projeto junto à piscina em construção; em `/metodo-royal` e `/servicos` | Imagem ilustrativa, gerada por IA, utilizando a identidade visual e os uniformes da marca Royal Splash; não retrata funcionários, obras ou clientes reais. |

## RS-02.14-C5 — histórico de SHA e de status (2026-12-23)

Nenhum arquivo de imagem mudou na C5. Desde a RS-02.14-C4, os arquivos publicados não levam metadados de geração: a coluna "Metadado de origem" descreve o arquivo original, e este registro é o lugar que guarda a procedência. No `.json`, `sha256` é o SHA vigente e `history` guarda os valores anteriores.

### SHA alterado na C4

| Arquivo | SHA anterior | SHA vigente | KB | Motivo | Commit |
|---|---|---|---|---|---|
| `src/assets/corp-hotel.jpg` | `9d99a4044ad16b3a80eca9216c87771b929368cb6ec33c42a9154be08f0b683c` | `d3602eca2fbd04acc25dea0a498dabef9192dc0cae314c486cd23df717f81a30` | 7471 → 6972 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/corp-manutencao.jpg` | `96565c840597bad3a3cb5f5bff77cac2284d8ee475763f7b947f0e01bc2851d7` | `d3e54fabe0f34fcc24fac5178e87270b5b9f73dd45e86ffd66f196613ff5876b` | 7476 → 7050 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/corp-olimpica.jpg` | `b6e59e99cb3edc773f9450cd7fcb52fbeb61ebba42d38b70de2fea30309fd144` | `4e5f3d4135d224c6bcfdfeb79053cbadc8456748f12e93e52ee65082b8aa3bef` | 7528 → 7017 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/corp-revestimento.jpg` | `11878e0cc6828026fa667ceb3dcc14a7d181af8d01632b0d5a8fe0706aac70a2` | `596003fd90e83d60fa89ec7f07a9b512ed02cd049d2d403f7f99fbc58789bbed` | 8763 → 6104 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/fibra-antes.jpg` | `29a2cfb50e77562cd216d2e125b935573ad7e44f3211ae62464a8da6863db690` | `b3464e2465fd7509d4dacb7d9293fd04682ce68ded48172fa58ca4914911445f` | 2090 → 2062 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/fibra-aplicacao.jpg` | `a2f510d75ef168c006b9c5a5af56e3df0f5e5a4e831672ab04f1a596a07684a5` | `582d359c166b95b33e0929db4772cda0069bef6cb069e801078cd2275d6954a8` | 1743 → 1605 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/fibra-depois.jpg` | `ed42fff8d2dddd22b3f4de5beeb14d07a8de4f92f31f963da4d2a7ce789d8936` | `01946c75e725e41547ddbafc68374b098e1524cdd4cdac3dc5e7aef085c83c1c` | 2194 → 2055 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/lazer-deck.jpg` | `2eab20f99299e1a0d9f07db83fa82e85d9b257665ab37019af6fa8ddabc69396` | `9dcc854fff6e3cda30702f313b743bf27ecb00e83341a68c325bca6826ee2fcc` | 2205 → 2178 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/lazer-geral.jpg` | `e65922f4d3a0be03a67b1e18add101b3d92bd710640b25f2b54e75fb5e09bf9c` | `d66cd792158aa6596eea1fa93494ef5a6baae4d7aab221867a07be6678182afc` | 1970 → 1942 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/lazer-gourmet.jpg` | `1b7f46dc0d7423e2e7ead5514aff74af09f927c25b9c606696045a494d9f5e33` | `5f3870680d51656f62dbb69a5babc4635d99b035962109d8fed66b67ceb4d056` | 2087 → 2060 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/lazer-noturno.jpg` | `d9a5991c552a504d570af50a7f2c423844356a4b3522284624e7489df24284e4` | `0a6700b24aec7cd4fabc1b9cf5182c3dd29a2afe571c7592f8b7a6f763fb6da6` | 1962 → 1934 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/obra-3.jpg` | `62a80f534d2bfc1612aadff1ac915b81fc378ee84e398d40110619c9da517953` | `70d5087bf3101c5df9aa8987bf5dd91283ceab81852dc2d8cd3d2eea174159eb` | 8938 → 8253 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/obra-7.jpg` | `6d64f3cb39b8face00cae5d1da9bbc7d43758942c17dc91511dfc17ff623f6e8` | `d0019fad6b6309a045856dd4051ce5dfc1cdae6bf203b0dcbca73ea29bdbe305` | 6977 → 6950 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/processo-estrutura.jpg` | `3a695a30432910b56d95f1b3f14c7bbbef8fbd3b69ac23c70b50a06cef705a6e` | `e2b88e060d95685f5fa6ea27ed183fd6837d7c304706ac21a7285b7002b3faf4` | 10109 → 9256 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/processo-impermeabilizacao.jpg` | `c3fe98eed77d68a5b445f6df977b6ef533d2149d3cf54bc83325a8527088c3ae` | `1b112269698cdb4b715b53460588896361adee7b5d89ab77eaad5133498e8388` | 2847 → 2288 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/reforma-antes.jpg` | `ff3f2f11a2b6f466822e619b507f1a6292e5cf0a921e742b34c712c33bc07874` | `220494e2909e0f9679619fc643ab80a3eaa21e38e735e4746f56cb00d22c4bc2` | 2264 → 2236 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/reforma-aplicacao.jpg` | `1f2449a5ebdd332e707755ee0702855a8bcb49ffc0de1d72acdb15af0c8d1327` | `870f188e4ed356211c981453d1108b5bc55ae1ec0343335c7bb741baedda5e7f` | 1985 → 1791 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/reforma-depois.jpg` | `cbb90e978f1756625da396a9b1174f120df0fdb640989691cdecdf0aadcdd446` | `98b7a9e274bd4740f501f4a55b3cf8daf30a843d9df241ec1026fee4185082ee` | 2108 → 1886 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/reforma-remocao.jpg` | `d5fb43e6e1bd07eca96907b566319e8d8ad36829eb6d7160eb0fb54bd292af5a` | `f3479711c8a85d4c453eb76dd670c5477e16b13cea4fa39b2c887651b7376fd1` | 2134 → 1996 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/reparo-subaquatico-hero.png` | `8d81de95e3cf60a116e6b3e5054df426410ce1d42a4754d383d7c8d209365bf1` | `670506ea8690ccc43031a722430b13e78549db629eedf174483356c85446147e` | 2121 → 2098 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/sauna-aquecedor.jpg` | `af7230c535806cd997bdd1f13e71408b4760c0ea70fed16684b7d9539f52f3ed` | `92df5cc400d40217fa959e24bc9aa467771f0c941afe2e48df840b5fab42d7bb` | 1709 → 1682 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/sauna-espaco-integrado.jpg` | `1550d539d803d7d15bde31081dc5e8fc178612412c8e94f80f73bb4733d1ef33` | `fc4619bb5aaf630894e75d386d2278dbd431e417e8736d7df266a2fb2e6e5650` | 2066 → 2038 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/sauna-interior.jpg` | `99aed4a764b07e567ed5e5a4218252e41d4ecc0b52a911798c7a4da56293772e` | `83d8f8fcf9ec9b7abd279215f3c391b3f5852ff8d0b65984ed9e0d4ec27f62ec` | 1840 → 1812 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/sauna-spa.jpg` | `efe5168c543be8c9d52d7e0fb0317ea4a6871ddcf83574e5595f0d0780f83ad8` | `8aa817c812d9d211459e69883fd066b7df228ca3100b0291a974ef01b028bd04` | 2111 → 2084 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/servico-lazer.jpg` | `72a6ca63bd3d4154881032ad8f3ea296662a1749640dea08339877e599618086` | `8aaa2cb66322dc014353e3e56629faba1c93752f99b760b7a197a63e2f7653a4` | 8019 → 7437 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/servico-reforma.jpg` | `cd9d1bbf7093bedc328ad719eb7cdb4802aadc2d66135349bccf7cd5b7989dc9` | `0aaa34acbcaa8a9ebd070cb4e31f187c17de96af5e6a3b82578dbff6d6860eb9` | 7649 → 7143 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/servico-sauna.jpg` | `43501410e449359c24d45125eb2e56419557a86be6ee5ad85420ffdaadca5dd9` | `c048159a7cfd7af24228a065a082f97be9294e112331f8775534bc153ed4c2fb` | 7043 → 6618 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/sobre-equipe.jpg` | `6ba9f9d3c90572c9ee3fd759ff84473f4292200b5d8596da66224b69c3a5dc54` | `8cbfee06b0c5e7f07b17b1c349b1c4b635752d0edf6778abb432966c3b1c8958` | 7892 → 6344 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/vazamento-hero-panoramico.png` | `d12b4dfaa27b14558f501f5319cec51cc911a4bbd2dadcf4b3db2f9b745c13ee` | `5e41816ca374b23c453b8f6ea278adc99b646f5c929b65fa7ec7504871930549` | 6933 → 6924 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/vazamento-inspecao-localizada.png` | `e4f8baa4afc0d2be7f7fe1c55694b8f84ef8c1967df58794ca5e73dc840f0fb1` | `1bf547ef1dd48dc27fe04a85069d544a941f9f513cb83076347208a6658d694b` | 1905 → 1896 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/vazamento-reparo-localizado.png` | `ad2b4c0b9330a4aae566bdfe3407affef7fff20764ea636f9c2d1968558fc1b8` | `d2d782323edaa2263a9cfad6408872b29ea9b009608c9be8863793c48ad5b7c2` | 1970 → 1961 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/vazamento-teste-pressao.png` | `e951703e92943b94032aa2525ea5e9a6e116f560641a28e03179613fc5d4c754` | `55d9021fd17eaa200f70e57398502d9b01ea74765132cf9372e37840c9ef900d` | 1661 → 1653 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/corp-piscina-condominio.jpg` | `824bc00223db253c3505ad00d2d9b0a2aba191944c82ac17c066869a3e7e0d02` | `fb68d5468ae5f1944de599be1d0dac6e137f0c6c6860f92c40c6ee7765eaca4c` | 221 → 220 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/home/quem-projeta.webp` | `946e2419ea40b7fd91b6294cec201987fa3b147cecd3a4b9c07d6a52a1c05534` | `8b390cab726a7ca5801e7f24b4ee485ca26166298b6ebb6ba3bbdbd61e934c62` (intermediário) | — | troca da foto por decisão de Marco (RS-02.14-C1) | `038eeb1` |
| `src/assets/home/quem-projeta.webp` | `8b390cab726a7ca5801e7f24b4ee485ca26166298b6ebb6ba3bbdbd61e934c62` | `2a673bdbe192252e90e9c9f6c2da60257d1ee1c61cb59ae5806b3ca46a37191c` | 368 → 368 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |
| `src/assets/metodo-process-integracao.webp` | `5ae7a7d5f69ca38b6b18cb03a00e380976b12374e040cfc4f20d14b996ac5f48` | `ceb762b82b87be1fbd13c00bf40dcfd1753a1917bccbacb916d4a0e2c660bb11` (intermediário) | 915 → 996 | troca do arquivo pela versão com o logo corrigido, por decisão de Marco (RS-02.14-C4); nesta troca os pixels mudaram | `c32654d` |
| `src/assets/metodo-process-integracao.webp` | `ceb762b82b87be1fbd13c00bf40dcfd1753a1917bccbacb916d4a0e2c660bb11` | `6e0e8888d71d5852f977af737b1a308b1682fe5f77d5995bdd5e4a6d0c88a8ad` | 996 → 893 | limpeza de metadados RS-02.14-C4, sem alteração de pixels (arquivo-fonte recebido, nunca publicado com metadados) | `c32654d` |
| `src/assets/metodo-process-conducao.webp` | `547308e9271f2917e7bfe6cd75401bb703455f94012f5c4060c1d14c09226287` | `1307cd5ef6e1e6910f4ebae63406feccab92f5024d9fc132098aafb78df0c469` | 764 → 683 | limpeza de metadados RS-02.14-C4, sem alteração de pixels | `c32654d` |

### Status corrigido

| Arquivo | Antes | Vigente | Motivo | Commit |
|---|---|---|---|---|
| `src/assets/sobre-equipe.jpg` | retirada; sem uso; nota: "cena gerada de equipe apresentada como fotografia de projetos" | restaurada (em uso); src/pages/sobre.astro; nota: "Imagem ilustrativa, gerada por IA; não retrata funcionários, obras ou clientes reais. Restaurada e em uso em /sobre por decisão de Marco (2026-12-23). Nunca apresentar como prova." | restaurada em /sobre por decisão de Marco (RS-02.14-C4, confirmada em 2026-12-23) | `c32654d` |
| `src/assets/sobre-borda-piscina.jpg` | gerada ilustrativa (nova); src/pages/sobre.astro; nota: "Borda de piscina residencial com ferramentas de acabamento. Gerada, ilustrativa; substitui processo-acabamento em /sobre." | retirada; sem uso; nota: "Borda de piscina residencial com ferramentas de acabamento. Gerada, ilustrativa; substitui processo-acabamento em /sobre. Saiu de /sobre na RS-02.14-C4, com a volta da foto da reunião; arquivo preservado, sem uso." | saiu de /sobre com a restauração da foto da reunião (RS-02.14-C4) | `c32654d` |
| `src/assets/vazamento-reparo.jpg` | fora de uso; src/pages/lp/vazamento-rj.astro, src/pages/lp/vazamento.astro; nota: "não referenciada já em produção" | fora de uso; sem uso; nota: "não referenciada já em produção" | correção do registro (RS-02.14-C5): nenhuma página cita o arquivo, nem citava quando o registro foi criado | `b51a5b3` |

### SHA vigente das demais imagens registradas

Conteúdo não alterado na C4 nem na C5; o SHA passa a constar aqui para conferência.

| Arquivo | SHA vigente |
|---|---|
| `src/assets/fibra-detalhe.jpg` | `616269b3b45695503ac35141d234d276318c68e43924be2e0eda7511b6f6ef10` |
| `src/assets/home-hero-r2-poster.jpg` | `987204fe058db49007f15038e78bc7fe894d2cd20e13cd63013eef5732aaa9e3` |
| `src/assets/home-hero-r2.mp4` | `a02f4c85534eb3a2faa4ec0224ce2bdd086baceabb4dbf7fb3536af077f924b9` |
| `src/assets/metodo-process-entendimento.png` | `68e74dec953d4a1c2081d11934c7cc6b3770c1f21e8a5e16a0b661996ffede9d` |
| `src/assets/metodo-process-entrega.png` | `b259f6ed82ce472e8140289b961ce4fddff9697ecc7b2ecad194bc5c98ccbc2f` |
| `src/assets/metodo-process-escopo.png` | `d9a3127491fe1fa524779935747af07d8bf388446f8a95f6f017959ed5f09769` |
| `src/assets/metodo-process-obra-supervisionada.png` | `acfac8bb3f2049ad861c69e1821b9bc72b050c48c8eb2c8e12128193bdb9711d` |
| `src/assets/obra-1.jpg` | `623cca5e06bb5f5914904014c22b59c7afafecc9d877989ca45855d4e638e88b` |
| `src/assets/obra-2.jpg` | `303ad89eb59d005b4e7b42b2c9e0a6d497500577eeb3ef451e83bbc3af629299` |
| `src/assets/obra-4.jpg` | `4291f7028f35b4521fdd7610a525900928b8db3fa0e835e676a437a472b3cf9d` |
| `src/assets/obra-5.jpg` | `4a633e90b589b6647a57556e81aac3b61654cfd4aed899d4c71406e07970bff6` |
| `src/assets/obra-6.jpg` | `b0868ac75935e0437d79a45ff900aff63869de7ae98ae14e8d4b75022ff4599e` |
| `src/assets/obra-8.jpg` | `ba3d236821b9ae323a70da4ad412d0ae7664a4257634163bc9400f153a8e778d` |
| `src/assets/processo-acabamento.jpg` | `8b3fb450f3cacde524bfa8e48007cc80a018fdc901742e686fea75007a8a2b62` |
| `src/assets/processo-concretagem.jpg` | `52f217a85577756f155115d78228b2222dac1317217c8bfb0f33193d5369d060` |
| `src/assets/processo-escavacao.jpg` | `57122ecd43b4f4f439c2e0d9dc3f589bd0557ce74595b3c8f60a8feba7a87420` |
| `src/assets/processo-gourmet.jpg` | `1a723c6fc48d04d0b21246808ae77e47e95053308247f434a5c55c7f11204887` |
| `src/assets/residential-process-delivery.png` | `263d1c641c2d01ba895853694526f9826ecfa10a09e94e231876c7f4a6e0aea2` |
| `src/assets/residential-process-scope.png` | `826ba9670cba962455813c59f24f9b3bea1de05672270190bfdf66eaa1fee446` |
| `src/assets/residential-process-understanding.png` | `2dd34a418ce1f8690194b5960a77bc93871b925927a4ccabb841034e341a3aba` |
| `src/assets/residential-process-work.png` | `957b3a4406eb96bb8eff1b521329c2ace5778564ca1c37823e18a6b701dccc47` |
| `src/assets/servico-fibra.jpg` | `7d1beb61aba9af3d4a2ce1cd24d38422ad360d48aaedb2b7a107aae406059186` |
| `src/assets/servico-piscina.jpg` | `58f03707b9fd4c48268b29b0d09ea53f5a83c7fc40c7b6860ce8aea0463c6e06` |
| `src/assets/servico-vazamento.jpg` | `a03b78e904580f36502dcc7f6c2591e1819e134d30eb18d9f77deaa4be948b52` |
| `src/assets/vazamento-investigacao-original.png` | `7bc0ffb6cba86aa48f9fa2d92047c9c8c041f7735faef7885629ec8fa27b61f7` |
| `src/assets/vazamento-reparo-original.png` | `b127dfa39fa22c4578cfdfb06730de530e1bdfad12469eb0538284b785c35a70` |
| `src/assets/vazamento-reparo.jpg` | `a4764b330c9ad925e9af98c460f9b599e9140f661a3804a2f5791f18d2561713` |
| `public/apple-touch-icon.png` | `baff05f3c782e7d3817e6da19b3b8699418aa949e3f4991d8f1ade1aeb92a566` |
| `public/logo.png` | `a778d5fa9a718d834a1eaef6b473d7771616aa5fa50150edddca8c572ebbfaf8` |
| `public/web-app-manifest-192x192.png` | `8b9b81213c3d17699b96f3725266d050a4765098f8ccb8b2749185a7760ff675` |
| `public/web-app-manifest-512x512.png` | `f28cfb656a1bb830350ad7ae78fc53de8b52b1893a1962d76acc1f46fd312700` |
| `src/assets/sobre-borda-piscina.jpg` | `1cc6587de857665227ecb9eacbb45071b87330f3ac36e6825eb590449e31e41e` |
| `src/assets/transformacao/royal-transformacao-01-escavacao.webp` | `b26d0a3f41adebdc87bc35ca0a4489ed89f0735d940ccbfafcf72d3a9f3f00a9` |
| `src/assets/transformacao/royal-transformacao-02-estrutura.webp` | `f58c1e01e3a8795ecc6fc1a5716601b1f30a65f7b470f79f5d0fc8fd70cbc4d8` |
| `src/assets/transformacao/royal-transformacao-03-impermeabilizacao.webp` | `349e409fa3da4d939310e4036d82669c753f4bb72fbe773572991cf952736f58` |
| `src/assets/transformacao/royal-transformacao-04-revestimento-borda.webp` | `07ccc80705942d63ad64759509b38451b6ca5b94423b03f99c386991ef47bb60` |
| `src/assets/transformacao/royal-transformacao-05-agua-ambiente-pronto.webp` | `819f6632e635575b2a3d2ab2360771d19008304f27dbcb178d73049461b34f1e` |
| `src/assets/home-hero-r3.mp4` | `f6729fb1cfe10576a01bddcb79621cd6e93d3744aa34c997ba1290b84db617b2` |
| `src/assets/home-hero-r3-poster.jpg` | `afb923ab3499362267b43893fcf4f1914f47fec7f47ce56b2ad9ada24e2a8a7a` |
| `src/assets/home-hero-r3-poster-mobile.jpg` | `918d65ca5c880368105ec85a3713f43f17edf693b477311bfe6d9d797453c94b` |
| `src/assets/home/residencial-manha.webp` | `e820ec9ee1f8526d0fd11d70c8995bb2d543c9a439b51c4a5e9d810739ac12f9` |
| `src/assets/home/residencial-tarde.jpg` | `bb8d0ae9bf563b8ef79d01c09e6b8498ca5582df59f650e16867c0c5e3adb66f` |
| `src/assets/home/residencial-noite.jpg` | `92b3c740ed946c9fc5d4d44fa10e62136467b75530b015cb4e9a57f6206827ae` |
| `src/assets/home/ponte-escala.jpg` | `45abe15b690a0ef3dca08bcb0bbd89919e13ea756f740380e8ce8a8a66c7b38b` |
| `src/assets/home/corporativo-uso-coletivo.webp` | `399c44263ed94e14dae8bdd0ede1f8312f58c5cacfb73585f3489c5c70c2f940` |
| `src/assets/home/passagem-entardecer.jpg` | `a2996cbf28d9b0de0049e87e34281bda8ae89ef276fd5353840bc34b5bb9e7ba` |

## ROYAL-LP-01 — LP Troca Subaquática de Revestimento (2026-12-26)

| Arquivo | sha256 | Metadado de origem | Uso | Procedência |
|---|---|---|---|---|
| `src/assets/troca-subaquatica-hero.webp` | `f2e487d9a38dc2450f97c826fb94d9b64cdf87e3da79a44f4f913a3ebfe4b7ad` | nenhum | /lp/troca-subaquatica | imagem ilustrativa, gerada por IA; não retrata funcionários, obras ou clientes reais |
| `src/assets/troca-subaquatica-detalhe.webp` | `0a82ad638e42845f40c7838d76960c4bc4baa9549408a5ea3f43988ba5e6cbc0` | nenhum | /lp/troca-subaquatica | imagem ilustrativa, gerada por IA; não retrata funcionários, obras ou clientes reais |
