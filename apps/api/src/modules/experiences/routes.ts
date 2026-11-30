import { Router } from "express";
import { z } from "zod";
import { createEmptyCard } from "@hope/shared";
import { asyncHandler, HttpError } from "../../lib/http";
import { prisma } from "../../lib/prisma";
import { requireAuth } from "../../middlewares/auth";
import { purgeOrphans } from "../media/orphans";
import { libraryPreview } from "./library";
import { assertOwnMedia, findOwned, generateSlug, parseCard, syncMediaUsage, toExperience, toJson } from "./helpers";
import { createExperienceSchema, listQuerySchema, themeSchema, updateExperienceSchema, visibilitySchema } from "./schemas";

/** Biblioteca pessoal de cards, tema e visibilidade. Tudo exige login e só mostra o que é do usuário. */
export const router = Router();
router.use(requireAuth);

const studyStateSchema = z.enum(["errei", "revisar", "acertei"]);
const studyIds = (content: unknown) => {
  const card = parseCard(content);
  return new Set(card.study?.flashcards.map((item) => item.id) ?? []);
};

router.get(
  "/:id/study-progress",
  asyncHandler(async (req, res) => {
    const row = await findOwned(String(req.params.id), req.user!.id);
    if (!row || !parseCard(row.content).study) throw new HttpError(404, "STUDY_CONTENT_NOT_FOUND", "Este card não tem conteúdo de estudo");
    const records = await prisma.flashcardProgress.findMany({
      where: { experienceId: row.id, userId: req.user!.id },
      select: { cardId: true, state: true, updatedAt: true },
    });
    res.json({ progress: Object.fromEntries(records.map((record) => [record.cardId, { state: record.state, updatedAt: record.updatedAt }])) });
  }),
);

router.put(
  "/:id/study-progress/:cardId",
  asyncHandler(async (req, res) => {
    const row = await findOwned(String(req.params.id), req.user!.id);
    const cardId = z.string().min(1).max(40).parse(req.params.cardId);
    const { state } = z.object({ state: studyStateSchema }).parse(req.body);
    if (!studyIds(row.content).has(cardId)) throw new HttpError(404, "FLASHCARD_NOT_FOUND", "Este flashcard não existe neste card");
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

/**
 * A Biblioteca: resumo de cada card + miniatura da primeira página (o conteúdo inteiro não sai daqui).
 * Sem `recent`, do editado mais recentemente para o mais antigo; com `recent=N`, os N últimos abertos.
 */
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { category, recent } = listQuerySchema.parse(req.query);
    const rows = await prisma.experience.findMany({
      where: { ownerId: req.user!.id, ...(category ? { category } : {}), ...(recent ? { lastOpenedAt: { not: null } } : {}) },
      orderBy: recent ? { lastOpenedAt: "desc" } : { updatedAt: "desc" },
      ...(recent ? { take: recent } : {}),
      select: {
        id: true, title: true, category: true, theme: true, slug: true, visibility: true,
        accessMode: true, isDraft: true, sourceTemplateId: true, createdAt: true, updatedAt: true, lastOpenedAt: true,
        content: true,
      },
    });
    res.json({ experiences: rows.map(({ content, ...r }) => ({ ...r, ...libraryPreview(content) })) });
  }),
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const body = createExperienceSchema.parse(req.body);
    const card = body.content !== undefined ? parseCard(body.content) : createEmptyCard(body.theme);
    if (body.theme) card.theme = body.theme;
    if (body.title) card.title = body.title;

    const mediaIds = await assertOwnMedia(card, req.user!.id);
    const row = await prisma.experience.create({
      data: { ownerId: req.user!.id, category: body.category, title: card.title, theme: card.theme, content: toJson(card) },
    });
    if (mediaIds.length) await syncMediaUsage(row.id, req.user!.id, mediaIds);
    res.status(201).json({ experience: toExperience(row) });
  }),
);

/** Abrir o card no editor: devolve o card e marca `lastOpenedAt` (alimenta "Abertos recentemente"). */
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const current = await findOwned(String(req.params.id), req.user!.id);
    const row = await prisma.experience.update({ where: { id: current.id }, data: { lastOpenedAt: new Date() } });
    res.json({ experience: toExperience(row) });
  }),
);

/** Salvamento do editor. Título e tema do card são espelhados nas colunas. */
router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const current = await findOwned(String(req.params.id), req.user!.id);
    const body = updateExperienceSchema.parse(req.body);

    const data: Record<string, unknown> = {};
    let mediaIds: string[] | null = null;
    if (body.accessMode) data.accessMode = body.accessMode;
    if (body.content !== undefined) {
      const card = parseCard(body.content);
      if (body.title) card.title = body.title;
      mediaIds = await assertOwnMedia(card, req.user!.id);
      Object.assign(data, { content: toJson(card), title: card.title, theme: card.theme });
    } else if (body.title) {
      const card = parseCard(current.content);
      card.title = body.title;
      Object.assign(data, { content: toJson(card), title: body.title });
    }

    const row = await prisma.experience.update({ where: { id: current.id }, data });
    if (mediaIds) await syncMediaUsage(current.id, req.user!.id, mediaIds);
    res.json({ experience: toExperience(row) });
  }),
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const current = await findOwned(String(req.params.id), req.user!.id);
    await prisma.$transaction([
      prisma.experienceMinigame.deleteMany({ where: { experienceId: current.id } }),
      prisma.mediaUsage.deleteMany({ where: { experienceId: current.id } }),
      prisma.experience.delete({ where: { id: current.id } }),
    ]);
    await purgeOrphans(req.user!.id);
    res.status(204).end();
  }),
);

router.patch(
  "/:id/theme",
  asyncHandler(async (req, res) => {
    const current = await findOwned(String(req.params.id), req.user!.id);
    const { theme } = themeSchema.parse(req.body);
    const card = parseCard(current.content);
    card.theme = theme;
    const row = await prisma.experience.update({ where: { id: current.id }, data: { theme, content: toJson(card) } });
    res.json({ experience: toExperience(row) });
  }),
);

/**
 * PRIVATE: só o dono. LINK: quem tem o endereço. PUBLISHED: também na comunidade.
 * Ao sair de PRIVATE, o card ganha endereço (slug) e deixa de ser rascunho.
 */
router.patch(
  "/:id/visibility",
  asyncHandler(async (req, res) => {
    const current = await findOwned(String(req.params.id), req.user!.id);
    const { visibility, accessMode } = visibilitySchema.parse(req.body);

    const data: Record<string, unknown> = { visibility, ...(accessMode ? { accessMode } : {}) };
    if (visibility !== "PRIVATE") {
      data.isDraft = false;
      if (!current.slug) data.slug = await generateSlug(current.title);
    }
    // Entrar na comunidade grava a data (ordena o feed); sair não apaga as curtidas, só some do feed.
    if (visibility === "PUBLISHED" && current.visibility !== "PUBLISHED") data.publishedAt = new Date();
    const row = await prisma.experience.update({ where: { id: current.id }, data });
    res.json({ experience: toExperience(row) });
  }),
);
