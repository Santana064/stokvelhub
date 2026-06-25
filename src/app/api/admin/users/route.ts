export const dynamic = "force-dynamic";

import { handle } from "@/lib/api";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/server/access";

export async function GET() {
  return handle(async () => {
    await requireAdmin();
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
        _count: { select: { memberships: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return { users };
  });
}
