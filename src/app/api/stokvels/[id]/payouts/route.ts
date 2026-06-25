import { handle } from "@/lib/api";
import { prisma } from "@/lib/db";
import {
  HttpError,
  requireMembership,
  requireStokvelAdmin,
} from "@/server/access";
import { schedulePayoutSchema } from "@/lib/validators";

type Params = { params: { id: string } };

export async function GET(_req: Request, { params }: Params) {
  return handle(async () => {
    await requireMembership(params.id);
    const payouts = await prisma.payout.findMany({
      where: { stokvelId: params.id },
      include: {
        recipient: {
          include: { user: { select: { name: true, email: true } } },
        },
      },
      orderBy: { scheduledFor: "desc" },
    });
    return { payouts };
  });
}

export async function POST(req: Request, { params }: Params) {
  return handle(async () => {
    const { user } = await requireStokvelAdmin(params.id);
    const data = schedulePayoutSchema.parse(await req.json());

    const recipient = await prisma.membership.findFirst({
      where: { id: data.recipientMembershipId, stokvelId: params.id },
    });
    if (!recipient) throw new HttpError(404, "Recipient not found in this stokvel");

    const payout = await prisma.payout.create({
      data: {
        stokvelId: params.id,
        recipientMembershipId: data.recipientMembershipId,
        amount: data.amount,
        scheduledFor: data.scheduledFor,
        note: data.note || null,
        recordedById: user.id,
      },
    });
    await prisma.auditLog.create({
      data: {
        stokvelId: params.id,
        actorId: user.id,
        action: "payout.scheduled",
        meta: { payoutId: payout.id, amount: data.amount },
      },
    });
    return { payout: { id: payout.id } };
  });
}
