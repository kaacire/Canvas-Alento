/**
 * Muda o plano de uma conta (útil enquanto o pagamento não existe).
 *   npm run plan:set -w @hope/api -- email@exemplo.com PREMIUM
 *   npm run plan:set -w @hope/api -- email@exemplo.com FREE
 */
import { PLANS } from "@hope/shared";
import { prisma } from "../src/lib/prisma";

const [email, plan] = process.argv.slice(2);
if (!email || !PLANS.includes(plan as (typeof PLANS)[number])) {
  console.error(`Uso: plan:set <email> <${PLANS.join("|")}>`);
  process.exit(1);
}

const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() }, select: { id: true } });
if (!user) {
  console.error("Nenhuma conta com esse e-mail.");
  process.exit(1);
}
await prisma.subscription.upsert({
  where: { userId: user.id },
  update: { plan: plan as "FREE" | "PREMIUM", status: "ACTIVE", expiresAt: null },
  create: { userId: user.id, plan: plan as "FREE" | "PREMIUM" },
});
console.log(`Plano de ${email}: ${plan}`);
await prisma.$disconnect();
