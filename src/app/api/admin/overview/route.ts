export const dynamic = "force-dynamic";

import { handle } from "@/lib/api";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/server/access";
import { toNumber } from "@/lib/money";

export async function GET() {
  return handle(async () => {
    await requireAdmin();

    const [users, stokvels, activeSubs, contributions, payouts] =
      await Promise.all([
        prisma.user.count(),
        prisma.stokvel.count(),
        prisma.stokvel.count({ where: { subscriptionStatus: "ACTIVE" } }),
        prisma.contribution.aggregate({
          _sum: { amount: true },
          where: { status: "CONFIRMED" },
        }),
        prisma.payout.aggregate({
          _sum: { amount: true },
          where: { status: "PAID" },
        }),
      ]);

    const price = Number(process.env.SUBSCRIPTION_PRICE_ZAR ?? "49.00");

    return {
      users,
      stokvels,
      activeSubscriptions: activeSubs,
      mrr: activeSubs * price,
      totalContributions: toNumber(contributions._sum.amount),
      totalPayouts: toNumber(payouts._sum.amount),
    };
  });
}
