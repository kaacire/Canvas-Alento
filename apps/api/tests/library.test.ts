import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { libraryPreview, RECENT_LIMIT } from "../src/modules/experiences/library";
import { listQuerySchema } from "../src/modules/experiences/schemas";

const text = (t: string) => ({ id: t, type: "text", text: t, x: 0, y: 0, w: 100, size: 20, role: "body", color: "ink", align: "center" });

describe("Biblioteca: miniatura e recentes", () => {
  it("usa os elementos da primeira página e conta as páginas", () => {
    const r = libraryPreview({ pages: [{ kind: "content", elements: [text("a"), text("b")] }, { kind: "content", elements: [text("c")] }] });
    assert.equal(r.pageCount, 2);
    assert.deepEqual(r.preview.map((e) => e.id), ["a", "b"]);
  });
  it("primeira página mini-game ou conteúdo inválido: miniatura vazia, sem quebrar", () => {
    assert.deepEqual(libraryPreview({ pages: [{ kind: "minigame", game: "hangman" }] }), { pageCount: 1, preview: [] });
    assert.deepEqual(libraryPreview(null), { pageCount: 0, preview: [] });
    assert.deepEqual(libraryPreview({ pages: "x" }), { pageCount: 0, preview: [] });
  });
  it("limita a miniatura a 40 elementos", () => {
    const many = Array.from({ length: 60 }, (_, i) => text(String(i)));
    assert.equal(libraryPreview({ pages: [{ kind: "content", elements: many }] }).preview.length, 40);
  });
  it("?recent aceita 1 a 10 e vira número; fora disso é recusado", () => {
    assert.equal(listQuerySchema.parse({ recent: String(RECENT_LIMIT) }).recent, 5);
    assert.equal(listQuerySchema.parse({}).recent, undefined);
    assert.throws(() => listQuerySchema.parse({ recent: "0" }));
    assert.throws(() => listQuerySchema.parse({ recent: "11" }));
  });
});
