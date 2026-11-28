import type { CardElement } from "./card";
import type { Category } from "./categories";
import type { ThemeKey } from "./themes";

/** Item do feed da comunidade (resposta de GET /community/feed). */
export interface FeedItem {
  id: string;
  slug: string;
  title: string;
  category: Category;
  theme: ThemeKey;
  publishedAt: string;
  pageCount: number;
  /** Elementos da primeira página, só para a miniatura. Vazio se a primeira página for um mini-game. */
  preview: CardElement[];
  owner: { id: string; username: string | null; name: string; avatarUrl: string | null };
  likes: number;
  likedByMe: boolean;
  favoritedByMe: boolean;
}

export interface FeedResponse {
  items: FeedItem[];
  /** Passe em `?cursor=` para a próxima página; null quando acabou. */
  nextCursor: string | null;
}

export const FEED_PAGE_SIZE = 12;
export const FEED_MAX_PAGE_SIZE = 30;
