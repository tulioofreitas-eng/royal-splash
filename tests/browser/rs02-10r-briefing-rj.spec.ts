import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { BRIEFINGS } from "../../src/components/lp/briefing-servicos";

// RS-02.10-R — o briefing por cliques do piloto em Construção, Reforma e Fibra RJ.
// RS-02.12 — e nas LPs gerais do lote 2, com os mesmos critérios.
const TODAS: { path: string; form: string; ref: RegExp; need: string; intent: string; exp: string; message?: string; context?: string; options: string[][] }[] = [
  { path: "/lp/piscinas-rj", form: "[data-piscinas-rj-intake-form]", ref: /^RS-piscinas-rj-/, need: "Tipo de projeto", intent: "POOL_CONSTRUCTION", exp: "HV-RJ-POOL-CONSTRUCTION", message: undefined,
    options: [["casa_pronta", "Piscina em casa pronta"], ["casa_em_obra", "Piscina em casa em construção"], ["cobertura_laje", "Piscina em cobertura ou laje"], ["pesquisando", "Ainda estou pesquisando"]] },
  { path: "/lp/reforma-rj", form: "[data-reforma-intake-form]", ref: /^RS-reforma-rj-/, need: "Reforma desejada", intent: "MAJOR_RENOVATION", exp: "HV-RJ-MAJOR-RENOVATION", message: undefined,
    options: [["revestimento", "Revestimento ou acabamento"], ["iluminacao_aquecimento", "Iluminação ou aquecimento"], ["automacao", "Automação"], ["completa", "Reforma completa"], ["nao_sei", "Não sei dizer"]] },
  { path: "/lp/fibra-rj", form: "[data-fibra-intake-form]", ref: /^RS-fibra-rj-/, need: "Tipo de serviço", intent: "FIBERGLASS_POOL_RESTORATION", exp: "HV-RJ-FIBERGLASS-RESTORATION", message: "Prazo: Urgente (próximas semanas)",
    options: [["restauracao", "Restauração"], ["reforma", "Reforma"], ["instalacao", "Instalação"], ["nao_sei", "Não sei dizer"]] },
  { path: "/lp/piscinas", form: "[data-piscinas-intake-form]", ref: /^RS-piscinas-[0-9a-f]{8}-/, need: "Tipo de projeto", intent: "POOL_CONSTRUCTION", exp: "LP-GERAL-POOL-CONSTRUCTION",
    options: [["casa_pronta", "Piscina em casa pronta"], ["casa_em_obra", "Piscina em casa em construção"], ["cobertura_laje", "Piscina em cobertura ou laje"], ["pesquisando", "Ainda estou pesquisando"]] },
  { path: "/lp/corporativo", form: "[data-corporativo-intake-form]", ref: /^RS-corporativo-/, need: "Necessidade da empresa", intent: "COMMERCIAL_POOL", exp: "LP-GERAL-COMMERCIAL-POOL", context: "corporativo_institucional",
    options: [["piscina_complexo", "Piscina ou complexo aquático"], ["reforma_coletiva", "Reforma de piscina coletiva"], ["lazer_hotel", "Área de lazer para hotel ou resort"], ["revestimento_submerso", "Troca de revestimento com a piscina cheia"], ["manutencao_expressa", "Manutenção expressa"], ["casa_maquinas", "Modernização da casa de máquinas"], ["seguranca_operacao", "Avaliação de segurança e operação"], ["nao_sei", "Ainda não sei"]] },
  { path: "/lp/lazer", form: "[data-lazer-intake-form]", ref: /^RS-lazer-/, need: "Área de lazer", intent: "LEISURE_AREA", exp: "LP-GERAL-LEISURE-AREA",
    options: [["completo", "Projeto completo"], ["gourmet", "Área gourmet"], ["deck", "Deck"], ["cobertura_pergolado", "Cobertura e pergolado"], ["paisagismo_iluminacao", "Paisagismo e iluminação"], ["reforma_area", "Reforma de toda a área de lazer"], ["nao_sei", "Ainda não sei"]] },
  { path: "/lp/sauna", form: "[data-sauna-intake-form]", ref: /^RS-sauna-/, need: "Sauna ou spa", intent: "SAUNA_SPA", exp: "LP-GERAL-SAUNA-SPA",
    options: [["seca", "Sauna seca"], ["vapor", "Sauna a vapor"], ["spa_ofuro", "Spa ou ofurô"], ["spa_independente", "Spa independente da piscina"], ["nao_sei", "Ainda não sei"]] },
  // RS-02.13 — lote 3.
  { path: "/lp/reforma", form: "[data-reforma-intake-form]", ref: /^RS-reforma-[0-9a-f]{8}-/, need: "Reforma desejada", intent: "MAJOR_RENOVATION", exp: "LP-GERAL-MAJOR-RENOVATION",
    options: [["revestimento", "Revestimento ou acabamento"], ["iluminacao_aquecimento", "Iluminação ou aquecimento"], ["automacao", "Automação"], ["formato_praia", "Alterar formato, profundidade ou criar praia, escada ou spa"], ["problemas_recorrentes", "Corrigir problemas recorrentes"], ["completa", "Reforma completa"], ["nao_sei", "Não sei dizer"]] },
  { path: "/lp/fibra", form: "[data-fibra-intake-form]", ref: /^RS-fibra-[0-9a-f]{8}-/, need: "Tipo de serviço", intent: "FIBERGLASS_POOL_RESTORATION", exp: "LP-GERAL-FIBERGLASS-RESTORATION", message: "Prazo: Urgente (próximas semanas)",
    options: [["restauracao", "Restauração"], ["reforma", "Reforma"], ["instalacao", "Instalação"], ["nao_sei", "Não sei dizer"]] },
  { path: "/lp/vazamento", form: "[data-vazamento-intake-form]", ref: /^RS-vazamento-[0-9a-f]{8}-/, need: "Sinal observado", intent: "POOL_LEAK_DETECTION", exp: "LP-GERAL-POOL-LEAK-DETECTION", message: "Prazo: Urgente (próximas semanas)",
    options: [["nivel_baixando", "Nível baixando"], ["suspeita_tubulacao", "Suspeita na tubulação"], ["umidade_entorno", "Umidade no entorno"], ["ja_reparei", "Já reparei e voltou"], ["nao_sei", "Não sei dizer"]] },
  { path: "/lp/reparo-subaquatico", form: "[data-reparo-subaquatico-intake-form]", ref: /^RS-reparo-subaquatico-/, need: "Reparo subaquático", intent: "UNDERWATER_REPAIR", exp: "LP-GERAL-UNDERWATER-REPAIR",
    options: [["revestimento_solto", "Revestimento ou azulejo solto"], ["revestimento_danificado", "Revestimento ou azulejo danificado"], ["rejunte", "Rejunte"], ["ralos_componentes", "Ralos ou outros componentes"], ["nao_sei", "Não sei dizer"]] },
];
// Uma LP só entra quando usa a peça única: reverter uma LP não derruba os testes das outras.
const LPS = TODAS.filter(({ path }) => path.slice(4) in BRIEFINGS);
const ok = { status: 201, json: { ok: true, replay: false, caseId: "c1", protocol: "P1" } };
const choice = (page: Page, value: string) => page.locator(`.vz-choice:has(input[value="${value}"])`);
const step = (page: Page, n: number) => page.locator(`[data-step="${n}"]`);
const events = (page: Page) => page.evaluate(() => ((window as any).dataLayer || []).map((e: any) => e.event).filter(Boolean));
const conversions = async (page: Page) => (await events(page)).filter((name: string) => name === "intake_created").length;

for (const lp of LPS) {
  test.describe(lp.path, () => {
    const campo = BRIEFINGS[lp.path.slice(4) as keyof typeof BRIEFINGS].campo; // em Vazamento, "sinal"
    const perguntaLocal = "local" in BRIEFINGS[lp.path.slice(4) as keyof typeof BRIEFINGS]; // Reparo Subaquático
    const open = async (page: Page) => { await page.goto(lp.path); await expect(page.locator(lp.form)).toHaveAttribute("data-form-ready", ""); };
    const fill = async (page: Page, phone = "(21) 98765-4321", option = lp.options[0][0]) => {
      await choice(page, option).click();
      await expect(step(page, 2)).toBeVisible();
      await choice(page, "aberto").click();
      await expect(step(page, 3)).toBeVisible();
      await page.locator('[name="nome"]').fill("Teste Local");
      await page.locator('[name="telefone"]').fill(phone);
      await page.locator('[name="cidade"]').fill("Petrópolis");
      if (perguntaLocal) await choice(page, "residencial").click();
      await page.locator('[name="consentimento"]').check();
    };
    const submit = (page: Page) => page.locator("[data-submit-btn]").click();

    test("uma pergunta por vez, opções do serviço e nada marcado; clique avança e anuncia", async ({ page }) => {
      await open(page);
      await expect(step(page, 1)).toBeVisible();
      await expect(step(page, 2)).toBeHidden();
      await expect(step(page, 3)).toBeHidden();
      expect(await step(page, 1).locator(".vz-choice__label").allTextContents()).toEqual(lp.options.map(([, label]) => label));
      expect(await page.locator(`${lp.form} input:checked`).count()).toBe(0);
      await step(page, 1).locator("[data-step-next]").click();
      await expect(page.locator(`[data-error-for="${campo}"]`)).toHaveText("Escolha uma opção para continuar.");
      await expect(step(page, 1).locator("input").first()).toBeFocused();
      await choice(page, lp.options[1][0]).click();
      await expect(step(page, 2).locator("legend")).toBeFocused();
      await expect(page.locator("[data-step-status]")).toHaveText(`Escolhido: ${lp.options[1][1]}. Passo 2 de 3.`);
      await expect(page.locator(`[data-error-for="${campo}"]`)).toHaveText("");
    });

    test("só com o teclado: um envio, um POST, um intake_created e o contrato de sempre", async ({ page }) => {
      const posts: any[] = [];
      await page.route("**/api/site-lead", (route) => { posts.push(route.request().postDataJSON()); return route.fulfill(ok); });
      await open(page);
      const before = await events(page);
      await step(page, 1).locator("input").first().focus();
      await page.keyboard.press("ArrowDown");
      await page.waitForTimeout(350);
      await expect(step(page, 1)).toBeVisible();
      await page.keyboard.press("Enter");
      await expect(step(page, 2).locator("legend")).toBeFocused();
      await page.keyboard.press("Tab"); await page.keyboard.press("Space"); await page.keyboard.press("Enter");
      await expect(step(page, 3).locator("legend")).toBeFocused();
      await page.keyboard.press("Tab"); await page.keyboard.type("Teste Teclado");
      await page.keyboard.press("Tab"); await page.keyboard.type("+55 21 98765-4321");
      await page.keyboard.press("Tab"); await page.keyboard.type("Petrópolis");
      if (perguntaLocal) { await page.keyboard.press("Tab"); await page.keyboard.press("Space"); }
      await page.keyboard.press("Tab"); await page.keyboard.type("Detalhe do teste");
      await page.locator('[name="consentimento"]').focus();
      await page.keyboard.press("Space");
      expect(await events(page)).toEqual(before);
      await page.locator("[data-submit-btn]").focus();
      await page.keyboard.press("Enter");
      await expect(page.locator("[data-success-state]")).toBeVisible();
      expect(posts).toHaveLength(1);
      const { submissionRef, consentCapturedAt, ...rest } = posts[0];
      expect(submissionRef).toMatch(lp.ref);
      expect(Number.isNaN(Date.parse(consentCapturedAt))).toBe(false);
      expect(rest).toEqual({
        projectContext: lp.context ?? "residencial", projectNeed: `${lp.need}: ${lp.options[1][1]}. Detalhe do teste`, city: "Petrópolis", name: "Teste Teclado",
        phone: "(21) 98765-4321", consent: true, policyRef: "royal-privacy-r2", source: "site", pageRef: lp.path, timeline: "urgente", ...(lp.message ? { message: lp.message } : {}),
      });
      expect((await events(page)).slice(before.length)).toEqual(["intake_created"]);
      const event = await page.evaluate(() => (window as any).dataLayer.find((e: any) => e.event === "intake_created"));
      expect(event).toMatchObject({ service_intent: lp.intent, experiment_id: lp.exp, entry_surface: lp.path, acquisition_geography: "RJ", has_attachments: false });
    });

    test("Voltar conserva as respostas; telefone inválido e aceite faltando não enviam", async ({ page }) => {
      let posts = 0;
      await page.route("**/api/site-lead", (route) => { posts += 1; return route.fulfill(ok); });
      await open(page);
      await fill(page, "abc");
      await submit(page);
      await expect(page.locator('[data-error-for="telefone"]')).toContainText("Formato de telefone inválido");
      await step(page, 3).locator("[data-step-back]").click();
      await expect(step(page, 2).locator('input[value="aberto"]')).toBeChecked();
      await step(page, 2).locator("[data-step-back]").click();
      await expect(step(page, 1).locator("input").first()).toBeChecked();
      await step(page, 1).locator("[data-step-next]").click();
      await step(page, 2).locator("[data-step-next]").click();
      await expect(page.locator('[name="nome"]')).toHaveValue("Teste Local");
      await page.locator('[name="telefone"]').fill("(21) 98765-4321");
      await page.locator('[name="consentimento"]').uncheck();
      await submit(page);
      await expect(page.locator('[data-error-for="consentimento"]')).toContainText("Confirme o consentimento");
      expect(posts).toBe(0);
    });

    test("400: Revisar dados mantém respostas e referência; conversão só no sucesso; novo pedido, nova referência", async ({ page }) => {
      const refs: string[] = [];
      await page.route("**/api/site-lead", (route) => { refs.push(route.request().postDataJSON().submissionRef); return refs.length === 1 ? route.fulfill({ status: 400, json: { error: "invalid_submission" } }) : route.fulfill(ok); });
      await open(page);
      await fill(page);
      await submit(page);
      await page.locator("[data-review-btn]").click();
      await expect(page.locator("[data-error-summary]")).toBeFocused();
      await expect(page.locator('[name="nome"]')).toHaveValue("Teste Local");
      expect(await conversions(page)).toBe(0);
      await submit(page);
      await expect(page.locator("[data-success-state]")).toBeVisible();
      expect(refs[1]).toBe(refs[0]);
      expect(await conversions(page)).toBe(1);
      await page.locator("[data-close-success]").click();
      await expect(step(page, 1)).toBeVisible();
      expect(await page.locator(`${lp.form} input:checked`).count()).toBe(0);
      await fill(page);
      await submit(page);
      await expect(page.locator("[data-success-state]")).toBeVisible();
      expect(refs).toHaveLength(3);
      expect(refs[2]).not.toBe(refs[0]);
    });

    test("503 é incerto: sem Revisar dados, nem num 400 seguinte; replay não conta conversão", async ({ page }) => {
      let calls = 0;
      await page.route("**/api/site-lead", (route) => { calls += 1; return route.fulfill(calls === 1 ? { status: 503, json: { error: "x" } } : calls === 2 ? { status: 400, json: { error: "x" } } : { status: 200, json: { ok: true, replay: true, caseId: "c1" } }); });
      await open(page);
      await fill(page);
      await submit(page);
      await expect(page.locator("[data-error-state]")).toBeVisible();
      await expect(page.locator("[data-review-btn]")).toBeHidden();
      await page.locator("[data-retry-btn]").click();
      await expect(page.locator("[data-error-message]")).toContainText("Dados inválidos");
      await expect(page.locator("[data-review-btn]")).toBeHidden();
      await page.locator("[data-retry-btn]").click();
      await expect(page.locator("[data-success-state]")).toBeVisible();
      expect(await conversions(page)).toBe(0);
    });

    test("o título não desloca a página quando a fonte definitiva chega", async ({ page }) => {
      const heights = async () => {
        await page.goto(lp.path);
        await page.evaluate(() => document.fonts.ready);
        const out: number[] = [];
        for (const width of [320, 360, 390, 900, 1350]) {
          await page.setViewportSize({ width, height: 900 });
          out.push(await page.locator(".lpe-hero h1").evaluate((el) => Math.round(el.getBoundingClientRect().height)));
        }
        return out;
      };
      const final = await heights();
      await page.route(/\.woff2/, (route) => route.abort());
      expect(await heights()).toEqual(final);
    });

    test("script que não carrega: aviso com canais e nenhum controle ativo", async ({ page }) => {
      await page.route("**/*", (route) => route.request().resourceType() === "script" ? route.abort() : route.continue());
      await page.goto(lp.path);
      await expect(page.locator("[data-form-unavailable]")).toBeVisible({ timeout: 12_000 });
      expect(await page.locator(`${lp.form} :is(input, textarea, button):not(:disabled)`).count()).toBe(0);
    });

    test.describe("sem JavaScript", () => {
      test.use({ javaScriptEnabled: false });
      test("aviso com canais, POST e nenhum controle ativo", async ({ page }) => {
        await page.goto(lp.path);
        await expect(page.locator("[data-form-unavailable]")).toBeVisible();
        await expect(page.locator(lp.form)).toHaveAttribute("method", "post");
        expect(await page.locator(`${lp.form} :is(input, textarea, button):not(:disabled)`).count()).toBe(0);
      });
    });

    for (const width of [320, 390]) {
      test(`${width} px: sem rolagem lateral, alvos de 44 px e axe limpo nos três passos`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await open(page);
        for (const n of [1, 2, 3]) {
          await expect(step(page, n)).toBeVisible();
          const bad = await page.evaluate((selector) => [...document.querySelectorAll<HTMLElement>(`${selector} :is(.vz-choice, button, input:not([type=radio]), textarea)`)]
            .map((el) => ({ el: el.outerHTML.slice(0, 60), r: el.getBoundingClientRect() })).filter(({ r }) => r.width > 0 && (r.height < 44 || r.width < 44)).map(({ el }) => el), lp.form);
          expect(bad).toEqual([]);
          expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
          await page.waitForTimeout(500);
          expect((await new AxeBuilder({ page }).include("main").analyze()).violations.map((v) => v.id)).toEqual([]);
          if (n < 3) await choice(page, n === 1 ? lp.options[0][0] : "aberto").click();
        }
      });
    }
  });
}

for (const [value, label] of [["restauracao", "Restauração"], ["reforma", "Reforma"], ["instalacao", "Instalação"]]) {
  test(`fibra: ${label} vai no texto da necessidade, com a mesma página de origem`, async ({ page }) => {
    let body: any;
    await page.route("**/api/site-lead", (route) => { body = route.request().postDataJSON(); return route.fulfill(ok); });
    await page.goto("/lp/fibra-rj");
    await expect(page.locator("[data-fibra-intake-form]")).toHaveAttribute("data-form-ready", "");
    await choice(page, value).click();
    await choice(page, "aberto").click();
    await page.locator('[name="nome"]').fill("Teste Local");
    await page.locator('[name="telefone"]').fill("(21) 98765-4321");
    await page.locator('[name="cidade"]').fill("Campos dos Goytacazes");
    await page.locator('[name="consentimento"]').check();
    await page.locator("[data-submit-btn]").click();
    await expect(page.locator("[data-success-state]")).toBeVisible();
    expect(body.projectNeed).toBe(`Tipo de serviço: ${label}`);
    expect(body.pageRef).toBe("/lp/fibra-rj");
  });
}
