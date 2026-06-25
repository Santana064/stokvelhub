export const dynamic = "force-dynamic";

import { handle } from "@/lib/api";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/server/access";
import { toNumber } from "@/lib/money";

export async function GET() {
  return handle(async () => {
    await requireAdmin();
    const stokvels = await prisma.stokvel.findMany({
      include: {
        createdBy: { select: { name: true, email: true } },
        _count: { select: { memberships: { where: { status: "ACTIVE" } } } },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return {
      groups: stokvels.map((s) => ({
        id: s.id,
        name: s.name,
        type: s.type,
        contributionAmount: toNumber(s.contributionAmount),
        subscriptionStatus: s.subscriptionStatus,
        memberCount: s._count.memberships,
        owner: s.createdBy,
        createdAt: s.createdAt,
      })),
    };
  });
}
