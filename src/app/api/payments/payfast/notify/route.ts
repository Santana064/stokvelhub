import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyItn } from "@/lib/payfast";
import { notify } from "@/lib/notify";

/**
 * PayFast ITN (Instant Transaction Notification) webhook.
 * PayFast POSTs url-encoded form data here after a payment. We must respond 200
 * quickly regardless, but only act on verified, completed payments.
 */
export async function POST(req: Request) {
  const raw = await req.text();
  const params = Object.fromEntries(new URLSearchParams(raw)) as Record<string, string>;

  const ok = await verifyItn(params);
  if (!ok) {
    console.warn("Rejected invalid PayFast ITN");
    return new NextResponse("Invalid", { status: 400 });
  }

  const complete = params.payment_status === "COMPLETE";
  const type = params.custom_str1;
  const recordId = params.custom_str2;

  try {
    if (complete && type === "contribution" && recordId) {
      const contribution = await prisma.contribution.update({
        where: { id: recordId },
        data: { status: "CONFIRMED", payfastRef: params.pf_payment_id ?? null },
        include: {
          membership: { include: { user: true } },
          stokvel: { select: { name: true } },
        },
      });
      await prisma.auditLog.create({
        data: {
          stokvelId: contribution.stokvelId,
          actorId: contribution.membership.userId,
          action: "contribution.paid_online",
          meta: { contributionId: recordId },
        },
      });
      await notify({
        userId: contribution.membership.userId,
        type: "contribution.confirmed",
        title: "Payment received",
        body: `Your contribution to ${contribution.stokvel.name} was received. Thank you!`,
        email: contribution.membership.user.email,
        phone: contribution.membership.user.phone,
        channels: ["IN_APP", "EMAIL", "WHATSAPP"],
      });
    }

    if (complete && type === "subscription" && recordId) {
      const periodEnd = new Date();
      periodEnd.setMonth(periodEnd.getMonth() + 1);
      const subscription = await prisma.subscription.update({
        where: { id: recordId },
        data: {
          status: "ACTIVE",
          payfastToken: params.token ?? null,
          currentPeriodEnd: periodEnd,
        },
      });
      await prisma.stokvel.update({
        where: { id: subscription.stokvelId },
        data: { subscriptionStatus: "ACTIVE" },
      });
      await prisma.auditLog.create({
        data: {
          stokvelId: subscription.stokvelId,
          action: "subscription.activated",
          meta: { subscriptionId: recordId },
        },
      });
    }
  } catch (err) {
    console.error("Error processing ITN", err);
    // Still return 200 so PayFast does not endlessly retry a record we can't map.
  }

  return new NextResponse("OK", { status: 200 });
}
