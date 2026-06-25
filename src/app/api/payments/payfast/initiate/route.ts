import { handle } from "@/lib/api";
import { prisma } from "@/lib/db";
import { HttpError, requireMembership } from "@/server/access";
import { buildPaymentFields, PAYFAST_PROCESS_URL } from "@/lib/payfast";
import { toNumber, currentCycleMonth } from "@/lib/money";
import { z } from "zod";

const schema = z.object({
  stokvelId: z.string().min(1),
  cycleMonth: z.string().regex(/^\d{4}-\d{2}$/).optional(),
});

const baseUrl = () =>
  process.env.NEXT_PUBLIC_APP_URL ?? process.env.AUTH_URL ?? "http://localhost:3000";

// A member pays their monthly contribution online via PayFast.
export async function POST(req: Request) {
  return handle(async () => {
    const body = schema.parse(await req.json());
    const { user, membership } = await requireMembership(body.stokvelId);

    const stokvel = await prisma.stokvel.findUniqueOrThrow({
      where: { id: body.stokvelId },
    });
    const cycleMonth = body.cycleMonth ?? currentCycleMonth();
    const amount = toNumber(stokvel.contributionAmount);
    if (amount <= 0) throw new HttpError(400, "This group has no contribution amount set");

    // Create a pending contribution; the ITN webhook confirms it.
    const contribution = await prisma.contribution.create({
      data: {
        stokvelId: stokvel.id,
        membershipId: membership.id,
        amount,
        cycleMonth,
        method: "ONLINE",
        status: "PENDING",
      },
    });

    const fields = buildPaymentFields({
      amount,
      itemName: `${stokvel.name} contribution ${cycleMonth}`,
      paymentId: contribution.id,
      returnUrl: `${baseUrl()}/stokvels/${stokvel.id}?payment=success`,
      cancelUrl: `${baseUrl()}/stokvels/${stokvel.id}?payment=cancelled`,
      notifyUrl: `${baseUrl()}/api/payments/payfast/notify`,
      email: user.email ?? undefined,
      nameFirst: user.name ?? undefined,
      custom: { type: "contribution", recordId: contribution.id, stokvelId: stokvel.id },
    });

    return { url: PAYFAST_PROCESS_URL, fields };
  });
}
