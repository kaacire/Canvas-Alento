import type { RequestHandler } from "express";
import type { PlanCapabilities } from "@hope/shared";
import { HttpError } from "../lib/http";
import { capabilitiesOf, getPlan } from "../lib/plan";

/**
 * Libera a rota só se o plano do usuário tem o recurso (ex.: "uploadOwnFiles" para o módulo de mídia).
 * Use depois de requireAuth. Recusa com 403 PLAN_REQUIRED.
 */
export const requireCapability =
  (key: { [K in keyof PlanCapabilities]: PlanCapabilities[K] extends boolean ? K : never }[keyof PlanCapabilities]): RequestHandler =>
  async (req, _res, next) => {
    try {
      const plan = await getPlan(req.user!.id);
      if (!capabilitiesOf(plan)[key]) throw new HttpError(403, "PLAN_REQUIRED", "Este recurso faz parte do plano Premium");
      next();
    } catch (e) {
      next(e);
    }
  };
