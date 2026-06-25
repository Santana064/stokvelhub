import { handle } from "@/lib/api";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/server/access";

type Params = { params: { id: string } };

export async function GET(_req: Request, { params }: Params) {
  return handle(async () => {
    await requireMembership(params.id);
    const members = await prisma.membership.findMany({
      where: { stokvelId: params.id, status: { not: "REMOVED" } },
      include: {
        user: { select: { id: true, name: true, email: true, image: true } },
      },
      orderBy: [{ role: "asc" }, { joinedAt: "asc" }],
    });
    return { members };
  });
}
