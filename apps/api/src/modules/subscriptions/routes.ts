import { Router } from "express";
import { PLAN_CAPABILITIES } from "@hope/shared";
import { asyncHandler, HttpError } from "../../lib/http";
import { getPlan } from "../../lib/plan";
import { prisma } from "../../lib/prisma";
import { requireAuth } from "../../middlewares/auth";

/** Assinatura Free/Premium. Os pagamentos ainda não foram definidos: não há como contratar o Premium por aqui. */
export const router = Router();

/** Plano que vale agora e o que ele inclui. */
router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const plan = await getPlan(req.user!.id);
    const sub = await prisma.subscription.findUnique({ where: { userId: req.user!.id }, select: { plan: true, status: true, startedAt: true, expiresAt: true } });
    res.json({ plan, capabilities: PLAN_CAPABILITIES[plan], subscription: sub });
  }),
);

router.post(
  "/checkout",
  requireAuth,
  asyncHandler(async () => {
    throw new HttpError(501, "PAYMENT_NOT_AVAILABLE", "A contratação do Premium ainda não está disponível");
  }),
);
