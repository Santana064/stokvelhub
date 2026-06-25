import { handle } from "@/lib/api";
import { prisma } from "@/lib/db";
import { HttpError, requireStokvelAdmin } from "@/server/access";
import { z } from "zod";
import { notify } from "@/lib/notify";

type Params = { params: { id: string } };

const patchSchema = z.object({
  status: z.enum(["SCHEDULED", "PAID", "CANCELLED"]),
});

export async function PATCH(req: Request, { params }: Params) {
  return handle(async () => {
    const payout = await prisma.payout.findUnique({
      where: { id: params.id },
      include: {
        recipient: { include: { user: true } },
        stokvel: { select: { name: true } },
      },
    });
    if (!payout) throw new HttpError(404, "Payout not found");

    const { user } = await requireStokvelAdmin(payout.stokvelId);
    const { status } = patchSchema.parse(await req.json());

    const updated = await prisma.payout.update({
      where: { id: params.id },
      data: { status },
    });
    await prisma.auditLog.create({
      data: {
        stokvelId: payout.stokvelId,
        actorId: user.id,
        action: "payout.updated",
        meta: { payoutId: params.id, status },
      },
    });

    if (status === "PAID") {
      await notify({
        userId: payout.recipient.userId,
        type: "payout.paid",
        title: "Payout sent",
        body: `Your payout from ${payout.stokvel.name} has been marked as paid.`,
        email: payout.recipient.user.email,
        phone: payout.recipient.user.phone,
        channels: ["IN_APP", "EMAIL", "WHATSAPP"],
      });
    }

    return { payout: { id: updated.id, status: updated.status } };
  });
}
