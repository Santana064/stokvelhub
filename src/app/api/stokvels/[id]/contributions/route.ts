import { handle } from "@/lib/api";
import { prisma } from "@/lib/db";
import {
  HttpError,
  requireMembership,
  requireStokvelAdmin,
} from "@/server/access";
import { recordContributionSchema } from "@/lib/validators";

type Params = { params: { id: string } };

export async function GET(_req: Request, { params }: Params) {
  return handle(async () => {
    await requireMembership(params.id);
    const contributions = await prisma.contribution.findMany({
      where: { stokvelId: params.id },
      include: {
        membership: {
          include: { user: { select: { name: true, email: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return { contributions };
  });
}

// Treasurer records a (typically cash) contribution on a member's behalf.
export async function POST(req: Request, { params }: Params) {
  return handle(async () => {
    const { user } = await requireStokvelAdmin(params.id);
    const data = recordContributionSchema.parse(await req.json());

    const membership = await prisma.membership.findFirst({
      where: { id: data.membershipId, stokvelId: params.id },
    });
    if (!membership) throw new HttpError(404, "Member not found in this stokvel");

    const contribution = await prisma.contribution.create({
      data: {
        stokvelId: params.id,
        membershipId: data.membershipId,
        amount: data.amount,
        cycleMonth: data.cycleMonth,
        method: data.method,
        status: data.status,
        note: data.note || null,
        recordedById: user.id,
      },
    });

    await prisma.auditLog.create({
      data: {
        stokvelId: params.id,
        actorId: user.id,
        action: "contribution.recorded",
        meta: { contributionId: contribution.id, amount: data.amount },
      },
    });

    return { contribution: { id: contribution.id } };
  });
}
