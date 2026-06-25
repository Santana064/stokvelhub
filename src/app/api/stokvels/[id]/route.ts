import { handle } from "@/lib/api";
import { prisma } from "@/lib/db";
import {
  HttpError,
  requireMembership,
  requireStokvelAdmin,
} from "@/server/access";
import { updateStokvelSchema } from "@/lib/validators";
import { getStokvelDetail } from "@/server/stokvels";

type Params = { params: { id: string } };

export async function GET(_req: Request, { params }: Params) {
  return handle(async () => {
    await requireMembership(params.id);
    const stokvel = await getStokvelDetail(params.id);
    if (!stokvel) throw new HttpError(404, "Stokvel not found");
    return { stokvel };
  });
}

export async function PATCH(req: Request, { params }: Params) {
  return handle(async () => {
    const { user } = await requireStokvelAdmin(params.id);
    const data = updateStokvelSchema.parse(await req.json());
    const stokvel = await prisma.stokvel.update({
      where: { id: params.id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.type !== undefined && { type: data.type }),
        ...(data.description !== undefined && {
          description: data.description || null,
        }),
        ...(data.contributionAmount !== undefined && {
          contributionAmount: data.contributionAmount,
        }),
        ...(data.payoutType !== undefined && { payoutType: data.payoutType }),
        ...(data.cycleStart !== undefined && { cycleStart: data.cycleStart }),
      },
    });
    await prisma.auditLog.create({
      data: {
        stokvelId: params.id,
        actorId: user.id,
        action: "stokvel.updated",
      },
    });
    return { stokvel: { id: stokvel.id } };
  });
}

export async function DELETE(_req: Request, { params }: Params) {
  return handle(async () => {
    await requireStokvelAdmin(params.id);
    await prisma.stokvel.delete({ where: { id: params.id } });
    return { ok: true };
  });
}
