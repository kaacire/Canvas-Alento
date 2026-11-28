import { randomUUID } from "node:crypto";
import express, { Router } from "express";
import { MEDIA_MAX_IMAGE_BYTES, detectImageMime, extensionFor, type MediaItem } from "@hope/shared";
import { asyncHandler, HttpError } from "../../lib/http";
import { prisma } from "../../lib/prisma";
import { fileSize, openFile, removeFile, saveFile } from "../../lib/storage";
import { requireAuth } from "../../middlewares/auth";
import { requireCapability } from "../../middlewares/plan";
import { rateLimit } from "../../middlewares/rateLimit";
import { purgeOrphans } from "./orphans";

/**
 * Arquivos próprios (Premium): biblioteca, upload e exclusão inteligente.
 * Por enquanto só imagens, em disco local.
 */
export const router = Router();

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Nome do arquivo vindo do navegador: só o nome (sem pasta), limitado, sem caracteres de controle. */
const cleanName = (raw: unknown) =>
  String(raw ?? "foto")
    .split(/[\\/]/)
    .pop()!
    .replace(/[\u0000-\u001f]/g, "")
    .trim()
    .slice(0, 120) || "foto";

/**
 * Imagem pública pelo id (o id é um UUID aleatório, impossível de adivinhar). Precisa ser pública
 * porque quem abre um card compartilhado não é o dono do arquivo. Fica antes do requireAuth.
 */
router.get(
  "/:id/file",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!UUID.test(id)) throw new HttpError(404, "MEDIA_NOT_FOUND", "Arquivo não encontrado");
    const file = await prisma.mediaFile.findUnique({ where: { id }, select: { storageKey: true, mimeType: true, sizeBytes: true } });
    if (!file || (await fileSize(file.storageKey)) === null) throw new HttpError(404, "MEDIA_NOT_FOUND", "Arquivo não encontrado");

    res.setHeader("Content-Type", file.mimeType);
    res.setHeader("Content-Length", String(file.sizeBytes));
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    openFile(file.storageKey).on("error", () => res.end()).pipe(res);
  }),
);

router.use(requireAuth);

/** Biblioteca pessoal: os arquivos que o usuário guardou (não os já "removidos" que só seguem em uso). */
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const rows = await prisma.mediaFile.findMany({
      where: { ownerId: req.user!.id, inLibrary: true, removedFromLibraryAt: null },
      orderBy: { createdAt: "desc" },
      select: { id: true, originalName: true, mimeType: true, sizeBytes: true, createdAt: true, _count: { select: { usages: true } } },
    });
    const files: MediaItem[] = rows.map((r) => ({
      id: r.id,
      name: r.originalName,
      mimeType: r.mimeType,
      sizeBytes: r.sizeBytes,
      createdAt: r.createdAt.toISOString(),
      usedIn: r._count.usages,
    }));
    res.json({ files });
  }),
);

/**
 * Upload: o corpo é o próprio arquivo (binário), com o nome no header X-Filename.
 * O formato é conferido pelo CONTEÚDO, nunca pelo nome ou pelo Content-Type enviado.
 */
router.post(
  "/",
  rateLimit({ windowMs: 10 * 60 * 1000, max: 40 }),
  requireCapability("uploadOwnFiles"),
  express.raw({ type: () => true, limit: MEDIA_MAX_IMAGE_BYTES }),
  asyncHandler(async (req, res) => {
    const body = req.body as Buffer;
    if (!Buffer.isBuffer(body) || body.length === 0) throw new HttpError(400, "EMPTY_FILE", "Nenhum arquivo enviado");

    const mimeType = detectImageMime(body);
    if (!mimeType) throw new HttpError(415, "UNSUPPORTED_FILE", "Envie uma imagem PNG, JPG, GIF, WebP, AVIF ou BMP");

    const ownerId = req.user!.id;
    const storageKey = `${ownerId}/${randomUUID()}.${extensionFor(mimeType)}`;
    await saveFile(storageKey, body);
    try {
      const row = await prisma.mediaFile.create({
        data: { ownerId, kind: "IMAGE", storageKey, mimeType, sizeBytes: body.length, originalName: cleanName(req.headers["x-filename"]), inLibrary: true },
        select: { id: true, originalName: true, mimeType: true, sizeBytes: true, createdAt: true },
      });
      const file: MediaItem = { id: row.id, name: row.originalName, mimeType: row.mimeType, sizeBytes: row.sizeBytes, createdAt: row.createdAt.toISOString(), usedIn: 0 };
      res.status(201).json({ file });
    } catch (e) {
      await removeFile(storageKey); // não deixa arquivo órfão se o banco falhar
      throw e;
    }
  }),
);

router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const name = cleanName(req.body?.name);
    const file = await findOwned(String(req.params.id), req.user!.id);
    const row = await prisma.mediaFile.update({ where: { id: file.id }, data: { originalName: name }, select: { id: true, originalName: true } });
    res.json({ file: { id: row.id, name: row.originalName } });
  }),
);

/**
 * Exclusão inteligente: sem uso, apaga de vez (banco e disco). Se algum card ainda usa a imagem,
 * ela sai da biblioteca mas continua existindo para não quebrar o card; some quando o último uso acabar.
 */
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const file = await findOwned(String(req.params.id), req.user!.id);
    const uses = await prisma.mediaUsage.count({ where: { fileId: file.id } });
    if (uses > 0) {
      await prisma.mediaFile.update({ where: { id: file.id }, data: { inLibrary: false, removedFromLibraryAt: new Date() } });
      res.json({ deleted: false, stillUsedIn: uses });
      return;
    }
    await prisma.mediaFile.delete({ where: { id: file.id } });
    await removeFile(file.storageKey);
    await purgeOrphans(req.user!.id);
    res.json({ deleted: true, stillUsedIn: 0 });
  }),
);

async function findOwned(id: string, ownerId: string) {
  if (!UUID.test(id)) throw new HttpError(404, "MEDIA_NOT_FOUND", "Arquivo não encontrado");
  const file = await prisma.mediaFile.findUnique({ where: { id }, select: { id: true, ownerId: true, storageKey: true } });
  if (!file || file.ownerId !== ownerId) throw new HttpError(404, "MEDIA_NOT_FOUND", "Arquivo não encontrado");
  return file;
}
