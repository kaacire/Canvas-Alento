import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { asyncHandler, HttpError } from "../../lib/http";
import { prisma } from "../../lib/prisma";
import { optionalAuth, requireAuth } from "../../middlewares/auth";
import { parseCard } from "../experiences/helpers";

/** Acesso público por link e progresso do participante (sem acesso do criador às respostas) */
export const router = Router();

/** Card abrível por link: PRIVATE só aparece para o dono (pré-visualização). */
async function findPlayable(slug: string, userId: string | undefined) {
  const row = await prisma.experience.findUnique({
    where: { slug },
    include: { owner: { select: { username: true, name: true } } },
  });
  const isOwner = !!row && !!userId && row.ownerId === userId;
  if (!row || (row.visibility === "PRIVATE" && !isOwner)) {
    throw new HttpError(404, "EXPERIENCE_NOT_FOUND", "Este card não existe ou não está compartilhado");
  }
  if (row.accessMode === "LOGIN_REQUIRED" && !userId) {
    throw new HttpError(401, "LOGIN_REQUIRED", "Entre na sua conta para abrir este card");
  }
  return row;
}

router.get(
  "/public/:slug",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const row = await findPlayable(String(req.params.slug), req.user?.id);
    // Só o dono abrindo o próprio card conta como "aberto recentemente"; visitantes não mexem nisso.
    if (req.user?.id === row.ownerId) {
      await prisma.experience.update({ where: { id: row.id }, data: { lastOpenedAt: new Date() } });
    }
    res.json({
      experience: {
        id: row.id,
        title: row.title,
        theme: row.theme,
        content: parseCard(row.content),
        owner: { username: row.owner.username, name: row.owner.name },
      },
    });
  }),
);

const progressSchema = z.object({
  currentStepId: z.string().max(60).nullable(),
  data: z.record(z.unknown()).refine((v) => JSON.stringify(v).length <= 8000, "Progresso grande demais"),
});

const flashcardStateSchema = z.enum(["errei", "revisar", "acertei"]);

/** Coleta IDs estáveis de cartões no formato study/flashcards já serializado no conteúdo. */
router.get(
  "/progress/:slug/flashcards",
  requireAuth,
  asyncHandler(async (req, res) => {
    const row = await findPlayable(String(req.params.slug), req.user!.id);
    const records = await prisma.flashcardProgress.findMany({
      where: { experienceId: row.id, userId: req.user!.id },
      select: { cardId: true, state: true, updatedAt: true },
    });
    res.json({ progress: Object.fromEntries(records.map((record) => [record.cardId, { state: record.state, updatedAt: record.updatedAt }])) });
  }),
);

router.put(
  "/progress/:slug/flashcards/:cardId",
  requireAuth,
  asyncHandler(async (req, res) => {
    const row = await findPlayable(String(req.params.slug), req.user!.id);
    const cardId = z.string().min(1).max(120).parse(req.params.cardId);
    const { state } = z.object({ state: flashcardStateSchema }).parse(req.body);
    const card = parseCard(row.content);
    if (!card.study?.flashcards.some((item) => item.id === cardId)) {
      throw new HttpError(404, "FLASHCARD_NOT_FOUND", "Este flashcard não existe nesta experiência");
    }
    const where = { experienceId_userId_cardId: { experienceId: row.id, userId: req.user!.id, cardId } };
    const saved = await prisma.flashcardProgress.upsert({
      where,
      update: { state },
      create: { experienceId: row.id, userId: req.user!.id, cardId, state },
      select: { cardId: true, state: true, updatedAt: true },
    });
    res.json({ progress: saved });
  }),
);

router.get(
  "/progress/:slug",
  requireAuth,
  asyncHandler(async (req, res) => {
    const row = await findPlayable(String(req.params.slug), req.user!.id);
    const saved = await prisma.participantProgress.findUnique({
      where: { experienceId_userId: { experienceId: row.id, userId: req.user!.id } },
    });
    res.json({ progress: saved ? { ...(saved.state as object), updatedAt: saved.updatedAt } : null });
  }),
);

router.put(
  "/progress/:slug",
  requireAuth,
  asyncHandler(async (req, res) => {
    const row = await findPlayable(String(req.params.slug), req.user!.id);
    const state = progressSchema.parse(req.body);
    const jsonState = state as Prisma.InputJsonValue;
    const where = { experienceId_userId: { experienceId: row.id, userId: req.user!.id } };
    const saved = await prisma.participantProgress.upsert({
      where,
      update: { state: jsonState },
      create: { experienceId: row.id, userId: req.user!.id, state: jsonState },
    });
    res.json({ progress: { ...state, updatedAt: saved.updatedAt } });
  }),
);

router.delete(
  "/progress/:slug",
  requireAuth,
  asyncHandler(async (req, res) => {
    const row = await findPlayable(String(req.params.slug), req.user!.id);
    await prisma.participantProgress.deleteMany({ where: { experienceId: row.id, userId: req.user!.id } });
    res.status(204).end();
  }),
);
