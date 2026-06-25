import { handle } from "@/lib/api";
import { prisma } from "@/lib/db";
import { HttpError, requireStokvelAdmin } from "@/server/access";
import { z } from "zod";

type Params = { params: { id: string } };

const patchSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED"]),
});

export async function PATCH(req: Request, { params }: Params) {
  return handle(async () => {
    const contribution = await prisma.contribution.findUnique({
      where: { id: params.id },
    });
    if (!contribution) throw new HttpError(404, "Contribution not found");

    const { user } = await requireStokvelAdmin(contribution.stokvelId);
    const { status } = patchSchema.parse(await req.json());

    const updated = await prisma.contribution.update({
      where: { id: params.id },
      data: { status },
    });
    await prisma.auditLog.create({
      data: {
        stokvelId: contribution.stokvelId,
        actorId: user.id,
        action: "contribution.updated",
        meta: { contributionId: params.id, status },
      },
    });
    return { contribution: { id: updated.id, status: updated.status } };
  });
}

export async function DELETE(_req: Request, { params }: Params) {
  return handle(async () => {
    const contribution = await prisma.contribution.findUnique({
      where: { id: params.id },
    });
    if (!contribution) throw new HttpError(404, "Contribution not found");
    const { user } = await requireStokvelAdmin(contribution.stokvelId);
    await prisma.contribution.delete({ where: { id: params.id } });
    await prisma.auditLog.create({
      data: {
        stokvelId: contribution.stokvelId,
        actorId: user.id,
        action: "contribution.deleted",
        meta: { contributionId: params.id },
      },
    });
    return { ok: true };
  });
}
