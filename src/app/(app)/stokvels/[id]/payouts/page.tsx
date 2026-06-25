import { prisma } from "@/lib/db";
import { requireMembership } from "@/server/access";
import { getLedger } from "@/server/ledger";
import { toNumber } from "@/lib/money";
import { PayoutsView } from "./payouts-view";

export default async function PayoutsPage({
  params,
}: {
  params: { id: string };
}) {
  const { membership } = await requireMembership(params.id);
  const [payouts, ledger] = await Promise.all([
    prisma.payout.findMany({
      where: { stokvelId: params.id },
      include: {
        recipient: { include: { user: { select: { name: true, email: true } } } },
      },
      orderBy: { scheduledFor: "desc" },
    }),
    getLedger(params.id),
  ]);

  return (
    <PayoutsView
      stokvelId={params.id}
      isAdmin={membership.role === "ADMIN"}
      poolBalance={ledger.summary.poolBalance}
      members={ledger.members
        .filter((m) => m.status === "ACTIVE")
        .map((m) => ({
          membershipId: m.membershipId,
          name: m.user.name ?? m.user.email,
        }))}
      payouts={payouts.map((p) => ({
        id: p.id,
        amount: toNumber(p.amount),
        status: p.status,
        scheduledFor: p.scheduledFor.toISOString(),
        recipientName: p.recipient.user.name ?? p.recipient.user.email,
        note: p.note,
      }))}
    />
  );
}
