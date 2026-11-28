export const MEDIA_KINDS = ["IMAGE", "AUDIO"] as const;
export type MediaKind = (typeof MEDIA_KINDS)[number];

/**
 * Formatos aceitos. Por enquanto só imagens que o navegador exibe sozinho.
 * Ficam de fora: SVG (pode carregar script), HEIC/TIFF (o navegador não exibe).
 */
export const ACCEPTED_MIME_TYPES: Record<MediaKind, readonly string[]> = {
  IMAGE: ["image/png", "image/jpeg", "image/gif", "image/webp", "image/avif", "image/bmp"],
  AUDIO: [],
};

/** Limite por imagem. Limite total por conta ainda não definido. */
export const MEDIA_MAX_IMAGE_BYTES = 8 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = {
  "image/png": "png", "image/jpeg": "jpg", "image/gif": "gif", "image/webp": "webp", "image/avif": "avif", "image/bmp": "bmp",
};
export const extensionFor = (mime: string) => EXTENSIONS[mime] ?? "bin";

/**
 * Descobre o formato pelos primeiros bytes do arquivo (não confia no nome nem no Content-Type enviado).
 * Devolve null se não for uma imagem aceita.
 */
export function detectImageMime(b: Uint8Array): string | null {
  const at = (i: number, ...bytes: number[]) => bytes.every((v, k) => b[i + k] === v);
  const text = (i: number, s: string) => [...s].every((c, k) => b[i + k] === c.charCodeAt(0));
  if (b.length < 12) return null;
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "image/png";
  if (at(0, 0xff, 0xd8, 0xff)) return "image/jpeg";
  if (text(0, "GIF87a") || text(0, "GIF89a")) return "image/gif";
  if (text(0, "RIFF") && text(8, "WEBP")) return "image/webp";
  if (text(0, "BM")) return "image/bmp";
  if (text(4, "ftyp") && (text(8, "avif") || text(8, "avis"))) return "image/avif";
  return null;
}

/** Item da biblioteca pessoal (resposta de GET /media). */
export interface MediaItem {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  /** quantos cards usam esta imagem */
  usedIn: number;
}

/**
 * Arquivo armazenado ≠ uso do arquivo (seção 27).
 * Exemplo: { fileId: "media-001", usage: "cover" }
 */
export interface MediaReference {
  fileId: string;
  usage: string;
}
