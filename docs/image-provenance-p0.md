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
| `gerada ilustrativa (nova)` | gerada na P0.1 para um encaixe, sempre ilustrativa e nunca prova |
| `prova real autorizada` | nenhuma — exige original de câmera + autorização |

## Inventário
| `src/assets/corp-piscina-condominio.jpg` | 221 | IPTC trainedAlgorithmicMedia | gerada ilustrativa (nova) | src/pages/lp/corporativo.astro — Piscina de condomínio esvaziada, com manutenção de rejunte e fita de isolamento. Gerada, ilustrativa; substitui processo-impermeabilizacao em /lp/corporativo. |
| `src/assets/sobre-borda-piscina.jpg` | 188 | IPTC trainedAlgorithmicMedia | gerada ilustrativa (nova) | src/pages/sobre.astro — Borda de piscina residencial com ferramentas de acabamento. Gerada, ilustrativa; substitui processo-acabamento em /sobre. |

| Arquivo | KB | Metadado de origem | Categoria | Onde aparece |
|---|---:|---|---|---|
| `src/assets/corp-hotel.jpg` | 7471 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro, src/pages/lp/corporativo.astro |
| `src/assets/corp-manutencao.jpg` | 7476 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro, src/pages/lp/corporativo.astro |
| `src/assets/corp-olimpica.jpg` | 7528 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro, src/pages/lp/corporativo.astro |
| `src/assets/corp-revestimento.jpg` | 8763 | IPTC trainedAlgorithmicMedia | retirada | — — mergulhador assentando revestimento sem luvas (implausível) |
| `src/assets/fibra-antes.jpg` | 2090 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/fibra-rj.astro, src/pages/lp/fibra.astro |
| `src/assets/fibra-aplicacao.jpg` | 1743 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/fibra-rj.astro, src/pages/lp/fibra.astro |
| `src/assets/fibra-depois.jpg` | 2194 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/fibra-rj.astro, src/pages/lp/fibra.astro |
| `src/assets/fibra-detalhe.jpg` | 2155 | IPTC trainedAlgorithmicMedia | retirada | — — duplicada da galeria de fibra |
| `src/assets/home-hero-r2-poster.jpg` | 105 | sem marcador | retirada | — RS-02.4: substituído pelo hero r3 |
| `src/assets/home-hero-r2.mp4` | 3282 | n/a | retirada | — RS-02.4: substituído pelo hero r3 |
| `src/assets/lazer-deck.jpg` | 2205 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/lazer.astro |
| `src/assets/lazer-geral.jpg` | 1970 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro, src/pages/lp/lazer.astro |
| `src/assets/lazer-gourmet.jpg` | 2087 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/lazer.astro |
| `src/assets/lazer-noturno.jpg` | 1962 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/lazer.astro |
| `src/assets/metodo-process-entendimento.png` | 443 | sem marcador | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro, src/pages/metodo-royal.astro |
| `src/assets/metodo-process-entrega.png` | 362 | sem marcador | atual mantida (ilustrativa) | src/pages/metodo-royal.astro |
| `src/assets/metodo-process-escopo.png` | 343 | sem marcador | atual mantida (ilustrativa) | src/pages/metodo-royal.astro |
| `src/assets/metodo-process-obra-supervisionada.png` | 423 | sem marcador | atual mantida (ilustrativa) | src/pages/metodo-royal.astro |
| `src/assets/obra-1.jpg` | 6769 | IPTC trainedAlgorithmicMedia | retirada | — — gerada, era usada como prova de obra em /lp/piscinas |
| `src/assets/obra-2.jpg` | 6570 | IPTC trainedAlgorithmicMedia | retirada | — — gerada; deixou de ser poster do vídeo (6,5 MB) — poster agora é frame do próprio vídeo |
| `src/assets/obra-3.jpg` | 8938 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/piscinas-rj.astro, src/pages/lp/piscinas.astro |
| `src/assets/obra-4.jpg` | 9267 | IPTC trainedAlgorithmicMedia | retirada | — — gerada, era usada como prova de obra em /lp/piscinas |
| `src/assets/obra-5.jpg` | 7309 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/obra-6.jpg` | 8773 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/obra-7.jpg` | 6977 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/piscinas-rj.astro, src/pages/lp/piscinas.astro |
| `src/assets/obra-8.jpg` | 6195 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/processo-acabamento.jpg` | 1677 | IPTC trainedAlgorithmicMedia | fora de uso | — — substituída por imagem ilustrativa nova (P0.1) |
| `src/assets/processo-concretagem.jpg` | 9425 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/processo-escavacao.jpg` | 9183 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/processo-estrutura.jpg` | 10109 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/piscinas-rj.astro, src/pages/lp/piscinas.astro |
| `src/assets/processo-gourmet.jpg` | 5199 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/processo-impermeabilizacao.jpg` | 2847 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro, src/pages/lp/piscinas-rj.astro, src/pages/lp/piscinas.astro |
| `src/assets/reforma-antes.jpg` | 2264 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/reforma-rj.astro, src/pages/lp/reforma.astro |
| `src/assets/reforma-aplicacao.jpg` | 1985 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/reforma-rj.astro, src/pages/lp/reforma.astro |
| `src/assets/reforma-depois.jpg` | 2108 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/reforma-rj.astro, src/pages/lp/reforma.astro |
| `src/assets/reforma-remocao.jpg` | 2134 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/reforma-rj.astro, src/pages/lp/reforma.astro |
| `src/assets/reparo-subaquatico-hero.png` | 2121 | sem marcador | atual mantida (ilustrativa) | src/pages/lp/reparo-subaquatico.astro |
| `src/assets/residential-process-delivery.png` | 379 | sem marcador | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro |
| `src/assets/residential-process-scope.png` | 386 | sem marcador | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro |
| `src/assets/residential-process-understanding.png` | 518 | sem marcador | retirada | — — reunião encenada de quatro pessoas |
| `src/assets/residential-process-work.png` | 1419 | sem marcador | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro |
| `src/assets/sauna-aquecedor.jpg` | 1709 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/sauna.astro |
| `src/assets/sauna-espaco-integrado.jpg` | 2066 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/sauna.astro |
| `src/assets/sauna-interior.jpg` | 1840 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/sauna.astro |
| `src/assets/sauna-spa.jpg` | 2111 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/sauna.astro |
| `src/assets/servico-fibra.jpg` | 10553 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/servico-lazer.jpg` | 8019 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro, src/pages/lp/lazer.astro |
| `src/assets/servico-piscina.jpg` | 7437 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/servico-reforma.jpg` | 7649 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro, src/pages/lp/reforma-rj.astro, src/pages/lp/reforma.astro |
| `src/assets/servico-sauna.jpg` | 7043 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/sauna.astro |
| `src/assets/servico-vazamento.jpg` | 8487 | IPTC trainedAlgorithmicMedia | fora de uso | — — não referenciada já em produção |
| `src/assets/sobre-equipe.jpg` | 7892 | IPTC trainedAlgorithmicMedia | retirada | — — cena gerada de equipe apresentada como fotografia de projetos |
| `src/assets/vazamento-hero-panoramico.png` | 6933 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/vazamento-rj.astro, src/pages/lp/vazamento.astro |
| `src/assets/vazamento-inspecao-localizada.png` | 1905 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/components/site/SegmentContextPage.astro, src/pages/lp/vazamento-rj.astro, src/pages/lp/vazamento.astro |
| `src/assets/vazamento-investigacao-original.png` | 482 | sem marcador | atual mantida (ilustrativa) | src/pages/lp/vazamento-rj.astro, src/pages/lp/vazamento.astro |
| `src/assets/vazamento-reparo-localizado.png` | 1970 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/vazamento-rj.astro, src/pages/lp/vazamento.astro |
| `src/assets/vazamento-reparo-original.png` | 246 | sem marcador | atual mantida (ilustrativa) | src/pages/lp/vazamento-rj.astro, src/pages/lp/vazamento.astro |
| `src/assets/vazamento-reparo.jpg` | 2181 | IPTC trainedAlgorithmicMedia | fora de uso | src/pages/lp/vazamento-rj.astro, src/pages/lp/vazamento.astro — não referenciada já em produção |
| `src/assets/vazamento-teste-pressao.png` | 1661 | IPTC trainedAlgorithmicMedia | atual mantida (ilustrativa) | src/pages/lp/vazamento-rj.astro, src/pages/lp/vazamento.astro |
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
| `src/assets/home/quem-projeta.webp` | `8b390cab726a7ca5801e7f24b4ee485ca26166298b6ebb6ba3bbdbd61e934c62` | IPTC trainedAlgorithmicMedia (Meta) | A Royal (Quem projeta) — conferência da impermeabilização; polos com o logo Royal Splash. **Imagem ilustrativa, gerada por IA, utilizando a identidade visual e os uniformes da marca Royal Splash; não retrata funcionários, obras ou clientes reais.** Aceita por Marco na RS-02.14-C1; substitui a foto do RS-02.4 (`946e2419ea40b7fd91b6294cec201987fa3b147cecd3a4b9c07d6a52a1c05534`) | origem `a5ce259fdf155d917a5b056a37dce096520567d04aab63288d8178614c9f80c9`; recorte central 1600×1280, WebP q88 |
| `src/assets/home/passagem-entardecer.jpg` | `a2996cbf28d9b0de0049e87e34281bda8ae89ef276fd5353840bc34b5bb9e7ba` | sem marcador (Google no contêiner) | **retirada no RS-02.5** (repetia a cena da etapa 05 do Role); antes: passagem Quem projeta → Inicie, faixa baixa | sem alteração |

## RS-02.6 — pendência registrada (imagem da impermeabilização)

A substituição da imagem da impermeabilização foi **adiada por ordem** (RS-02.6, item 3): nada foi substituído nem gerado nesta etapa. Vale para a etapa 03 do Role na home (`src/assets/transformacao/royal-transformacao-03-impermeabilizacao.webp`) e para a foto de execução em `/corporativo` (`src/assets/processo-impermeabilizacao.jpg`). A troca fica para uma etapa posterior, depois do aceite visual do restante do site.

RS-02.6: `servico-lazer.jpg`, `servico-reforma.jpg` e `vazamento-inspecao-localizada.png` passam a ser usadas também em /servicos (SegmentContextPage), na mesma categoria das imagens que a página já usava (ilustrativas, sem valor de prova).

## RS-02.7 — poster vertical do hero no celular

`src/assets/home-hero-r3-poster-mobile.jpg` (`918d65ca5c880368105ec85a3713f43f17edf693b477311bfe6d9d797453c94b`): quadro aos 9 s do próprio `src/assets/home-hero-r3.mp4`, recorte 560×720, servido em WebP. Nenhuma imagem nova foi gerada; mesma categoria do clipe (sem valor de prova).

## RS-02.14-C3 — etapas 03 e 04 do Método Royal (2026-12-23)

Aceitas por Marco em 2026-12-23. Arquivos copiados sem conversão nem edição: o SHA-256 é o mesmo do original.

| Arquivo | sha256 | Metadado de origem | Uso | Procedência |
|---|---|---|---|---|
| `src/assets/metodo-process-integracao.webp` | `5ae7a7d5f69ca38b6b18cb03a00e380976b12374e040cfc4f20d14b996ac5f48` | IPTC trainedAlgorithmicMedia (Meta) | Método Royal, etapa 03 (Integrar): instalação da bomba e da tubulação em casa de máquinas; em `/metodo-royal` e `/servicos` | Imagem ilustrativa, gerada por IA, utilizando a identidade visual e os uniformes da marca Royal Splash; não retrata funcionários, obras ou clientes reais. |
| `src/assets/metodo-process-conducao.webp` | `547308e9271f2917e7bfe6cd75401bb703455f94012f5c4060c1d14c09226287` | IPTC trainedAlgorithmicMedia (Meta) | Método Royal, etapa 04 (Conduzir): conferência do projeto junto à piscina em construção; em `/metodo-royal` e `/servicos` | Imagem ilustrativa, gerada por IA, utilizando a identidade visual e os uniformes da marca Royal Splash; não retrata funcionários, obras ou clientes reais. |
