/** Planos (seção 21). Preços e limites de armazenamento ainda NÃO definidos; a quantidade de cards nunca é limitada. */
export const PLANS = ["FREE", "PREMIUM"] as const;
export type Plan = (typeof PLANS)[number];

export interface PlanCapabilities {
  createExperiences: boolean;
  shareByLink: boolean;
  publishToCommunity: boolean;
  uploadOwnFiles: boolean;
  personalFileLibrary: boolean;
  customization: "BASIC" | "EXTENDED";
  advancedCreationTools: "LIMITED" | "EXTENDED";
  creatorBenefits: "BASIC" | "EXTENDED";
  /** Quantidade de experiências NUNCA é limitada por plano. */
  maxExperiences: null;
}

export const PLAN_CAPABILITIES: Record<Plan, PlanCapabilities> = {
  FREE: {
    createExperiences: true,
    shareByLink: true,
    publishToCommunity: true,
    uploadOwnFiles: false,
    personalFileLibrary: false,
    customization: "BASIC",
    advancedCreationTools: "LIMITED",
    creatorBenefits: "BASIC",
    maxExperiences: null,
  },
  PREMIUM: {
    createExperiences: true,
    shareByLink: true,
    publishToCommunity: true,
    uploadOwnFiles: true,
    personalFileLibrary: true,
    customization: "EXTENDED",
    advancedCreationTools: "EXTENDED",
    creatorBenefits: "EXTENDED",
    maxExperiences: null,
  },
};

/** Limites de armazenamento: valores a definir (total por conta e por arquivo/tipo). */
export interface StorageLimits {
  totalBytes: number | null;
  perFileBytes: { IMAGE: number | null; AUDIO: number | null };
}

export const PLAN_LABELS: Record<Plan, string> = { FREE: "Gratuito", PREMIUM: "Premium" };

/** Linhas da tabela comparativa da página Planos (texto por plano). */
export const PLAN_FEATURES: { key: keyof PlanCapabilities; label: string; text: (c: PlanCapabilities) => string }[] = [
  { key: "createExperiences", label: "Criar cards ilimitados", text: () => "Sim" },
  { key: "shareByLink", label: "Compartilhar por link", text: (c) => (c.shareByLink ? "Sim" : "Não") },
  { key: "publishToCommunity", label: "Publicar na comunidade", text: (c) => (c.publishToCommunity ? "Sim" : "Não") },
  { key: "uploadOwnFiles", label: "Enviar seus próprios arquivos", text: (c) => (c.uploadOwnFiles ? "Sim" : "Não") },
  { key: "personalFileLibrary", label: "Biblioteca pessoal de arquivos", text: (c) => (c.personalFileLibrary ? "Sim" : "Não") },
  { key: "customization", label: "Personalização", text: (c) => (c.customization === "EXTENDED" ? "Ampliada" : "Básica") },
  { key: "advancedCreationTools", label: "Ferramentas avançadas de criação", text: (c) => (c.advancedCreationTools === "EXTENDED" ? "Ampliadas" : "Limitadas") },
  { key: "creatorBenefits", label: "Benefícios de criador", text: (c) => (c.creatorBenefits === "EXTENDED" ? "Ampliados" : "Básicos") },
];

export interface SubscriptionState {
  plan: Plan;
  status: string;
  expiresAt: Date | string | null;
}

/**
 * Plano que vale AGORA: sem assinatura, inativa ou vencida = gratuito.
 * Premium só vale com status ACTIVE e dentro da validade.
 */
export function effectivePlan(sub: SubscriptionState | null | undefined, now: Date = new Date()): Plan {
  if (!sub || sub.plan !== "PREMIUM" || sub.status !== "ACTIVE") return "FREE";
  if (sub.expiresAt && new Date(sub.expiresAt).getTime() <= now.getTime()) return "FREE";
  return "PREMIUM";
}
