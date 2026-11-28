import { Router } from "express";
import type { CardElement, FeedItem, FeedResponse } from "@hope/shared";
import { asyncHandler, HttpError } from "../../lib/http";
import { prisma } from "../../lib/prisma";
import { optionalAuth, requireAuth } from "../../middlewares/auth";
import { rateLimit } from "../../middlewares/rateLimit";
import { feedQuerySchema, targetSchema } from "./schemas";

/** Feed e recursos sociais: curtir, favoritar, seguir (sem comentários nem chat) */
export const router = Router();

const social = rateLimit({ windowMs: 60 * 1000, max: 120 });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* ---------------- feed ---------------- */

const encodeCursor = (at: Date, id: string) => Buffer.from(`${at.toISOString()}|${id}`).toString("base64url");
function decodeCursor(cursor: string): { at: Date; id: string } {
  const [iso, id] = Buffer.from(cursor, "base64url").toString("utf8").split("|");
  const at = new Date(iso ?? "");
  if (Number.isNaN(at.getTime()) || !id || !UUID.test(id)) throw new HttpError(400, "INVALID_CURSOR", "Cursor inválido");
  return { at, id };
}

/** Miniatura: elementos da 1ª página (limitados), sem mandar o card inteiro. */
function previewOf(content: unknown): { pageCount: number; preview: CardElement[] } {
  const pages = (content as { pages?: { kind?: string; elements?: CardElement[] }[] } | null)?.pages ?? [];
  const first = pages[0];
  return { pageCount: pages.length, preview: first?.kind === "content" ? (first.elements ?? []).slice(0, 40) : [] };
}

router.get(
  "/feed",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const q = feedQuerySchema.parse(req.query);
    const me = req.user?.id;
    if ((q.following || q.favorites) && !me) throw new HttpError(401, "UNAUTHORIZED", "Entre na sua conta para ver isso");

    const cur = q.cursor ? decodeCursor(q.cursor) : null;
    const where = {
      visibility: "PUBLISHED" as const,
      isDraft: false,
      publishedAt: { not: null },
      ...(q.owner || q.following
        ? { owner: { ...(q.owner ? { username: q.owner } : {}), ...(q.following ? { followers: { some: { followerId: me! } } } : {}) } }
        : {}),
      ...(q.favorites ? { id: { in: (await prisma.favorite.findMany({ where: { userId: me!, targetType: "EXPERIENCE" }, select: { targetId: true } })).map((f) => f.targetId) } } : {}),
      ...(cur
        ? { OR: [{ publishedAt: { lt: cur.at } }, { publishedAt: cur.at, id: { lt: cur.id } }] }
        : {}),
    };

    const rows = await prisma.experience.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
      take: q.limit + 1,
      select: {
        id: true, slug: true, title: true, category: true, theme: true, publishedAt: true, content: true,
        owner: { select: { id: true, username: true, name: true, avatarUrl: true } },
      },
    });
    const page = rows.slice(0, q.limit);
    const ids = page.map((r) => r.id);

    const [likeCounts, myLikes, myFavs] = await Promise.all([
      prisma.like.groupBy({ by: ["targetId"], where: { targetType: "EXPERIENCE", targetId: { in: ids } }, _count: { _all: true } }),
      me ? prisma.like.findMany({ where: { userId: me, targetType: "EXPERIENCE", targetId: { in: ids } }, select: { targetId: true } }) : [],
      me ? prisma.favorite.findMany({ where: { userId: me, targetType: "EXPERIENCE", targetId: { in: ids } }, select: { targetId: true } }) : [],
    ]);
    const counts = new Map(likeCounts.map((c) => [c.targetId, c._count._all]));
    const liked = new Set(myLikes.map((l) => l.targetId));
    const faved = new Set(myFavs.map((l) => l.targetId));

    const items: FeedItem[] = page.map((r) => ({
      id: r.id,
      slug: r.slug!,
      title: r.title,
      category: r.category,
      theme: r.theme,
      publishedAt: r.publishedAt!.toISOString(),
      ...previewOf(r.content),
      owner: r.owner,
      likes: counts.get(r.id) ?? 0,
      likedByMe: liked.has(r.id),
      favoritedByMe: faved.has(r.id),
    }));

    const last = page[page.length - 1];
    const body: FeedResponse = { items, nextCursor: rows.length > q.limit && last ? encodeCursor(last.publishedAt!, last.id) : null };
    res.json(body);
  }),
);

/* ---------------- curtir / favoritar ---------------- */

/** Só cards publicados na comunidade podem receber curtida/favorito; modelos da plataforma ainda não. */
async function assertTarget(input: unknown) {
  const { targetType, targetId } = targetSchema.parse(input);
  if (targetType !== "EXPERIENCE") throw new HttpError(400, "TARGET_NOT_SUPPORTED", "Por enquanto só cards da comunidade");
  const exp = await prisma.experience.findFirst({ where: { id: targetId, visibility: "PUBLISHED", isDraft: false }, select: { id: true } });
  if (!exp) throw new HttpError(404, "EXPERIENCE_NOT_FOUND", "Card não encontrado");
  return { targetType, targetId };
}

router.post(
  "/likes",
  requireAuth,
  social,
  asyncHandler(async (req, res) => {
    const t = await assertTarget(req.body);
    await prisma.like.upsert({
      where: { userId_targetType_targetId: { userId: req.user!.id, ...t } },
      update: {},
      create: { userId: req.user!.id, ...t },
    });
    res.json({ liked: true, likes: await prisma.like.count({ where: t }) });
  }),
);

router.delete(
  "/likes",
  requireAuth,
  social,
  asyncHandler(async (req, res) => {
    const { targetType, targetId } = targetSchema.parse(req.body);
    await prisma.like.deleteMany({ where: { userId: req.user!.id, targetType, targetId } });
    res.json({ liked: false, likes: await prisma.like.count({ where: { targetType, targetId } }) });
  }),
);

router.post(
  "/favorites",
  requireAuth,
  social,
  asyncHandler(async (req, res) => {
    const t = await assertTarget(req.body);
    await prisma.favorite.upsert({
      where: { userId_targetType_targetId: { userId: req.user!.id, ...t } },
      update: {},
      create: { userId: req.user!.id, ...t },
    });
    res.json({ favorited: true });
  }),
);

router.delete(
  "/favorites",
  requireAuth,
  social,
  asyncHandler(async (req, res) => {
    const { targetType, targetId } = targetSchema.parse(req.body);
    await prisma.favorite.deleteMany({ where: { userId: req.user!.id, targetType, targetId } });
    res.json({ favorited: false });
  }),
);

/* ---------------- seguir ---------------- */

/** Aceita o id do usuário ou o @username (o front só conhece o username do perfil). */
async function resolveCreator(param: string) {
  const user = await prisma.user.findUnique({
    where: UUID.test(param) ? { id: param } : { username: param.toLowerCase() },
    select: { id: true },
  });
  if (!user) throw new HttpError(404, "USER_NOT_FOUND", "Criador não encontrado");
  return user.id;
}

router.post(
  "/follows/:userId",
  requireAuth,
  social,
  asyncHandler(async (req, res) => {
    const followedId = await resolveCreator(String(req.params.userId));
    if (followedId === req.user!.id) throw new HttpError(400, "CANNOT_FOLLOW_SELF", "Você não pode seguir a si mesmo");
    await prisma.follow.upsert({
      where: { followerId_followedId: { followerId: req.user!.id, followedId } },
      update: {},
      create: { followerId: req.user!.id, followedId },
    });
    res.json({ following: true, followers: await prisma.follow.count({ where: { followedId } }) });
  }),
);

router.delete(
  "/follows/:userId",
  requireAuth,
  social,
  asyncHandler(async (req, res) => {
    const followedId = await resolveCreator(String(req.params.userId));
    await prisma.follow.deleteMany({ where: { followerId: req.user!.id, followedId } });
    res.json({ following: false, followers: await prisma.follow.count({ where: { followedId } }) });
  }),
);
