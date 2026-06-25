import { handle } from "@/lib/api";
import { prisma } from "@/lib/db";
import { requireStokvelAdmin } from "@/server/access";
import {
  buildPaymentFields,
  PAYFAST_PROCESS_URL,
  payfastConfig,
} from "@/lib/payfast";
import { z } from "zod";

const schema = z.object({ stokvelId: z.string().min(1) });

const baseUrl = () =>
  process.env.NEXT_PUBLIC_APP_URL ?? process.env.AUTH_URL ?? "http://localhost:3000";

// The treasurer upgrades the group to the paid plan (monthly subscription).
export async function POST(req: Request) {
  return handle(async () => {
    const { stokvelId } = schema.parse(await req.json());
    const { user } = await requireStokvelAdmin(stokvelId);

    const stokvel = await prisma.stokvel.findUniqueOrThrow({
      where: { id: stokvelId },
    });

    const subscription = await prisma.subscription.upsert({
      where: { stokvelId },
      create: { stokvelId, status: "FREE" },
      update: {},
    });

    const amount = payfastConfig.subscriptionPriceZar;
    const fields = buildPaymentFields({
      amount,
      itemName: `StokvelHub subscription — ${stokvel.name}`,
      itemDescription: "Monthly group subscription",
      paymentId: subscription.id,
      returnUrl: `${baseUrl()}/stokvels/${stokvelId}/settings?subscription=success`,
      cancelUrl: `${baseUrl()}/stokvels/${stokvelId}/settings?subscription=cancelled`,
      notifyUrl: `${baseUrl()}/api/payments/payfast/notify`,
      email: user.email ?? undefined,
      nameFirst: user.name ?? undefined,
      custom: { type: "subscription", recordId: subscription.id, stokvelId },
    });

    return { url: PAYFAST_PROCESS_URL, fields };
  });
}
