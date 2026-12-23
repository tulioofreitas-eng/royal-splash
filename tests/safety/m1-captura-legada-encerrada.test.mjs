import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { ALL } from "../../src/pages/api/lead.ts";

// RS-02.14-M1: /api/lead gravava contatos sem autorização e repetidos. Não pode voltar, nem em rollback.
test("/api/lead responds 410 to every method without touching the request body", async () => {
  for (const method of ["GET", "POST", "PUT", "PATCH", "DELETE"]) {
    const request = new Request("http://local/api/lead", {
      method,
      ...(method === "GET" ? {} : { body: JSON.stringify({ nome: "Teste Local", telefone: "21900000000" }) }),
    });
    const response = await ALL({ request });

    assert.equal(response.status, 410, method);
    assert.equal(request.bodyUsed, false, `${method} body must not be read`);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.doesNotMatch(await response.text(), /Teste Local|21900000000/);
  }
});

test("/obrigado cleans old links and keeps the thank-you message", () => {
  const source = readFileSync("src/pages/obrigado.astro", "utf8");

  assert.match(source, /if \(location\.search\) history\.replaceState/);
  assert.ok(source.indexOf("history.replaceState") < source.indexOf("<title>"), "cleanup must run before anything else loads");
  assert.match(source, /Recebemos sua solicitação!/);
});

test("the legacy mtm_campanha cookie is gone from the whole site source", () => {
  for (const entry of readdirSync("src", { recursive: true })) {
    if (!/\.(astro|ts|js|mjs)$/.test(entry)) continue;
    assert.doesNotMatch(readFileSync(join("src", entry), "utf8"), /mtm_campanha/, entry);
  }
});
