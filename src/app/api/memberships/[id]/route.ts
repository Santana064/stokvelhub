import { handle } from "@/lib/api";
import { prisma } from "@/lib/db";
import { HttpError, requireStokvelAdmin } from "@/server/access";
import { updateMembershipSchema } from "@/lib/validators";
import { notify } from "@/lib/notify";

type Params = { params: { id: string } };

export async function PATCH(req: Request, { params }: Params) {
  return handle(async () => {
    const membership = await prisma.membership.findUnique({
      where: { id: params.id },
      include: { user: true, stokvel: { select: { name: true } } },
    });
    if (!membership) throw new HttpError(404, "Member not found");

    const { user: actor } = await requireStokvelAdmin(membership.stokvelId);
    const data = updateMembershipSchema.parse(await req.json());

    const updated = await prisma.membership.update({
      where: { id: params.id },
      data: {
        ...(data.status !== undefined && { status: data.status }),
        ...(data.role !== undefined && { role: data.role }),
      },
    });

    await prisma.auditLog.create({
      data: {
        stokvelId: membership.stokvelId,
        actorId: actor.id,
        action: "membership.updated",
        meta: { membershipId: params.id, ...data },
      },
    });

    if (data.status === "ACTIVE") {
      await notify({
        userId: membership.userId,
        type: "membership.approved",
        title: "You're in!",
        body: `You have been approved to join ${membership.stokvel.name}.`,
        email: membership.user.email,
        phone: membership.user.phone,
        channels: ["IN_APP", "EMAIL", "WHATSAPP"],
      });
    }

    return { membership: { id: updated.id, status: updated.status, role: updated.role } };
  });
}
