import { z } from "zod";
import { FEED_MAX_PAGE_SIZE, FEED_PAGE_SIZE } from "@hope/shared";

export const feedQuerySchema = z.object({
  cursor: z.string().max(200).optional(),
  limit: z.coerce.number().int().min(1).max(FEED_MAX_PAGE_SIZE).default(FEED_PAGE_SIZE),
  /** só cards deste criador */
  owner: z.string().trim().toLowerCase().max(40).optional(),
  /** "1": só de quem eu sigo (exige login) */
  following: z.enum(["1"]).optional(),
  /** "1": só os que eu favoritei (exige login) */
  favorites: z.enum(["1"]).optional(),
});

export const targetSchema = z.object({
  // Só cards da comunidade recebem curtida/favorito; modelos da plataforma não.
  targetType: z.literal("EXPERIENCE").default("EXPERIENCE"),
  targetId: z.string().uuid(),
});
