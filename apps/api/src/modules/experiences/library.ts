import type { CardElement } from "@hope/shared";

/** Quantos cards aparecem em "Abertos recentemente". */
export const RECENT_LIMIT = 5;

/** Elementos da primeira página (só para a miniatura) e total de páginas; vazio se a primeira for mini-game. */
export function libraryPreview(content: unknown): { pageCount: number; preview: CardElement[] } {
  const pages = Array.isArray((content as { pages?: unknown })?.pages) ? ((content as { pages: { kind?: string; elements?: CardElement[] }[] }).pages) : [];
  const first = pages[0];
  return { pageCount: pages.length, preview: first?.kind === "content" ? (first.elements ?? []).slice(0, 40) : [] };
}
