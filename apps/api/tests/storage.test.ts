import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";

const dir = mkdtempSync(path.join(tmpdir(), "alento-storage-"));
process.env.DATABASE_URL = "postgresql://x:x@localhost:5432/x";
process.env.STORAGE_LOCAL_DIR = dir; // caminho absoluto: usado como está

let s: typeof import("../src/lib/storage");
before(async () => {
  s = await import("../src/lib/storage");
});
after(() => rmSync(dir, { recursive: true, force: true }));

describe("armazenamento em disco", () => {
  it("salva, mede e apaga um arquivo", async () => {
    await s.saveFile("dono-1/a.png", Buffer.from("conteudo"));
    assert.equal(await s.fileSize("dono-1/a.png"), 8);
    await s.removeFile("dono-1/a.png");
    assert.equal(await s.fileSize("dono-1/a.png"), null);
    await s.removeFile("dono-1/a.png"); // apagar de novo não dá erro
  });
  it("recusa chaves que saem da pasta de uploads", async () => {
    await assert.rejects(() => s.saveFile("../fora.png", Buffer.from("x")), /inválida/);
    await assert.rejects(() => s.saveFile("dono/../../fora.png", Buffer.from("x")), /inválida/);
    assert.throws(() => s.openFile("../../etc/passwd"), /inválida/);
  });
});
