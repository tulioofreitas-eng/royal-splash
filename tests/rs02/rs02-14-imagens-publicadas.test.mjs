// RS-02.14-C4 — regra permanente de Marco: imagem publicada sai sem metadados de geração
// e as fotos não oferecem download (dissuasão). A procedência fica no registro interno.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

const root = new URL("../../", import.meta.url);
const bytes = (path) => readFileSync(new URL(path, root));
const text = (path) => bytes(path).toString("utf8");
const list = (dir) => readdirSync(new URL(dir, root), { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile()).map((e) => `${e.parentPath}/${e.name}`.slice(root.pathname.length));

const MARKERS = ["trainedAlgorithmicMedia", "compositeWithTrainedAlgorithmicMedia", "jumdc2pa", "Made with Google AI"];

test("no published image carries generation metadata", () => {
  const source = list("src/").filter((f) => /\.(astro|ts|css)$/.test(f)).map(text).join("\n");
  const images = [...list("src/assets/"), ...list("public/")].filter((f) => /\.(png|jpe?g|webp|avif|gif|svg)$/i.test(f));
  const published = images.filter((f) => f.startsWith("public/") || source.includes(`/${f.split("/").pop()}"`) || source.includes(`/${f.split("/").pop()}'`));
  assert.ok(published.length > 50, `${published.length} images checked`);
  for (const file of published) for (const marker of MARKERS) assert.ok(!bytes(file).includes(marker), `${file}: ${marker}`);
});

test("the cleanup list matches the files in the repository", () => {
  for (const { arquivo, depois } of JSON.parse(text("docs/image-metadados-limpeza.json")).arquivos) {
    assert.equal(createHash("sha256").update(bytes(arquivo)).digest("hex"), depois, arquivo);
  }
});

test("every page shell deters image download and no link points to an image file", () => {
  for (const shell of ["src/layouts/SiteLayout.astro", "src/layouts/LandingLayout.astro", "src/pages/obrigado.astro"]) {
    assert.match(text(shell), /<ProtecaoImagens \/>/, shell);
  }
  for (const file of list("src/").filter((f) => f.endsWith(".astro"))) {
    assert.doesNotMatch(text(file), /<a\b[^>]*(\sdownload\b|href="[^"]+\.(png|jpe?g|webp|avif))/i, file);
  }
});

test("RS-02.14-C5: the provenance register has every current hash and keeps the previous ones", () => {
  const register = JSON.parse(text("docs/image-provenance-p0.json"));
  const md = text("docs/image-provenance-p0.md");
  for (const { file, sha256 } of register) {
    assert.equal(createHash("sha256").update(bytes(file)).digest("hex"), sha256, file);
    assert.ok(md.includes(sha256), `${file} in md register`);
  }
  for (const { arquivo, antes } of JSON.parse(text("docs/image-metadados-limpeza.json")).arquivos) {
    const previous = register.find((e) => e.file === arquivo).history.find((h) => h.sha256 === antes);
    assert.ok(previous?.reason && previous.commit, arquivo);
    assert.ok(md.includes(antes), `${arquivo} previous hash in md register`);
  }
  const meeting = register.find((e) => e.file === "src/assets/sobre-equipe.jpg");
  assert.deepEqual(meeting.usedIn, ["src/pages/sobre.astro"]);
  assert.match(meeting.note, /gerada por IA; não retrata funcionários, obras ou clientes reais/);
});
