const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3333/api";
const TOKEN_KEY = "alento.token";

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* navegador sem storage: o login vale só até recarregar */
  }
}

/** Erro da API com o código estável (ex.: EMAIL_TAKEN, LOGIN_REQUIRED). */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message?: string,
  ) {
    super(message ?? code);
  }
}

const MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: "E-mail ou senha incorretos.",
  EMAIL_TAKEN: "Este e-mail já tem uma conta.",
  USERNAME_TAKEN: "Este nome de usuário já está em uso.",
  UNAUTHORIZED: "Entre na sua conta para continuar.",
  LOGIN_REQUIRED: "Entre na sua conta para abrir este card.",
  EXPERIENCE_NOT_FOUND: "Card não encontrado.",
  FLASHCARD_NOT_FOUND: "Este flashcard não existe neste card.",
  CARD_INVALID: "O card tem algo fora das regras.",
  VALIDATION_ERROR: "Confira os campos preenchidos.",
  TEMPLATE_COMING_SOON: "Este modelo ainda não está disponível.",
  PLAN_REQUIRED: "Enviar fotos faz parte do plano Premium.",
  UNSUPPORTED_FILE: "Use uma imagem PNG, JPG, GIF, WebP, AVIF ou BMP.",
  FILE_TOO_LARGE: "A imagem é grande demais (máximo 8 MB).",
  EMPTY_FILE: "O arquivo está vazio.",
  MEDIA_NOT_OWNED: "O card usa uma foto que não está mais na sua biblioteca.",
  HAS_PUBLISHED_TEMPLATES: "Despublique seus modelos antes de excluir a conta.",
  FILES_IN_USE: "Algumas das suas fotos estão em uso por outras pessoas.",
  MINIGAMES_IN_USE: "Alguns dos seus mini-games estão em uso por outras pessoas.",
  RATE_LIMITED: "Muitas tentativas. Tente de novo em alguns minutos.",
};

export const friendlyError = (e: unknown) =>
  e instanceof ApiError ? MESSAGES[e.code] ?? e.message : "Não foi possível falar com o servidor.";

export async function api<T>(path: string, init: Omit<RequestInit, "body"> & { body?: unknown } = {}): Promise<T> {
  const token = getToken();
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      ...init,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    throw new ApiError(0, "NETWORK", "Sem conexão com o servidor");
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error ?? `HTTP_${res.status}`, data.message);
  return data as T;
}

/** Endereço público de uma foto da biblioteca. */
export const mediaUrl = (id: string) => `${BASE}/media/${id}/file`;

/** Envia um arquivo como corpo binário (o nome vai no header X-Filename). */
export async function uploadFile<T>(path: string, file: File): Promise<T> {
  const token = getToken();
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      method: "POST",
      headers: { "Content-Type": file.type || "application/octet-stream", "X-Filename": encodeURIComponent(file.name), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: file,
    });
  } catch {
    throw new ApiError(0, "NETWORK", "Sem conexão com o servidor");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error ?? `HTTP_${res.status}`, data.message);
  return data as T;
}
