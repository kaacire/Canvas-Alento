import { createReadStream } from "node:fs";
import { mkdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { env } from "../config/env";

/**
 * Armazenamento de arquivos em disco local (STORAGE_LOCAL_DIR).
 * Caminho relativo é resolvido a partir de apps/api, não de onde o comando foi rodado.
 * As chaves são geradas pelo servidor ("<dono>/<uuid>.<ext>"); qualquer chave que saia da pasta é recusada.
 */
const here = path.dirname(fileURLToPath(import.meta.url));
export const storageRoot = path.resolve(here, "../..", env.STORAGE_LOCAL_DIR);

function resolveKey(key: string): string {
  const full = path.resolve(storageRoot, key);
  if (full !== storageRoot && !full.startsWith(storageRoot + path.sep)) throw new Error("Chave de armazenamento inválida");
  return full;
}

export async function saveFile(key: string, data: Buffer): Promise<void> {
  const full = resolveKey(key);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, data);
}

export async function fileSize(key: string): Promise<number | null> {
  try {
    return (await stat(resolveKey(key))).size;
  } catch {
    return null;
  }
}

export const openFile = (key: string) => createReadStream(resolveKey(key));

/** Apaga o arquivo; se já não existe, tudo bem. */
export async function removeFile(key: string): Promise<void> {
  await rm(resolveKey(key), { force: true });
}
