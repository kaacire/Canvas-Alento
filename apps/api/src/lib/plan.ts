import { PLAN_CAPABILITIES, effectivePlan, type Plan, type PlanCapabilities } from "@hope/shared";
import { prisma } from "./prisma";

/** Plano que vale agora para o usuário (sem assinatura ou vencida = gratuito). */
export async function getPlan(userId: string): Promise<Plan> {
  const sub = await prisma.subscription.findUnique({ where: { userId }, select: { plan: true, status: true, expiresAt: true } });
  return effectivePlan(sub);
}

export const capabilitiesOf = (plan: Plan): PlanCapabilities => PLAN_CAPABILITIES[plan];
