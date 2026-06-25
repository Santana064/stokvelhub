import { prisma } from "@/lib/db";
import { requireMembership } from "@/server/access";
import { getLedger } from "@/server/ledger";
import { formatZAR, formatCycleMonth } from "@/lib/money";
import { initials } from "@/lib/utils";
import { Badge, Card, StatCard } from "@/components/ui";
import { OverviewActions } from "./overview-actions";
import { PaymentToast } from "@/components/payment-toast";

export default async function StokvelOverviewPage({
  params,
}: {
  params: { id: string };
}) {
  const { membership } = await requireMembership(params.id);
  const stokvel = await prisma.stokvel.findUniqueOrThrow({
    where: { id: params.id },
  });
  const ledger = await getLedger(params.id);
  const isAdmin = membership.role === "ADMIN";
  const { summary } = ledger;

  const progress =
    summary.expectedThisCycle > 0
      ? Math.min(
          100,
          Math.round((summary.collectedThisCycle / summary.expectedThisCycle) * 100),
        )
      : 0;

  return (
    <div className="space-y-6">
      <PaymentToast />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Pool balance" value={formatZAR(summary.poolBalance)} />
        <StatCard
          label="Collected (all time)"
          value={formatZAR(summary.totalCollected)}
        />
        <StatCard
          label="Paid out"
          value={formatZAR(summary.totalPaidOut)}
        />
        <StatCard
          label="Active members"
          value={String(summary.activeMembers)}
          hint={summary.arrearsCount > 0 ? `${summary.arrearsCount} owing` : "All paid up"}
        />
      </div>

      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">
              {formatCycleMonth(ledger.cycle)}
            </h2>
            <p className="text-sm text-gray-500">
              {formatZAR(summary.collectedThisCycle)} of{" "}
              {formatZAR(summary.expectedThisCycle)} collected
            </p>
          </div>
          <span className="text-2xl font-bold text-brand-700">{progress}%</span>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-brand-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </Card>

      <OverviewActions
        stokvelId={params.id}
        isAdmin={isAdmin}
        myMembershipId={membership.id}
        members={ledger.members.map((m) => ({
          membershipId: m.membershipId,
          name: m.user.name ?? m.user.email,
          status: m.status,
        }))}
        cycle={ledger.cycle}
        expectedPerMember={ledger.expectedPerMember}
        joinCode={isAdmin ? stokvel.joinCode : undefined}
      />

      <Card className="p-0">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-gray-900">Member ledger</h2>
          <p className="text-sm text-gray-500">
            Everyone can see who has paid this month — full transparency.
          </p>
        </div>
        <div className="divide-y divide-gray-100">
          {ledger.members.map((m) => (
            <div
              key={m.membershipId}
              className="flex items-center justify-between px-5 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800">
                  {initials(m.user.name)}
                </span>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {m.user.name ?? m.user.email}
                    {m.membershipId === membership.id && (
                      <span className="ml-1 text-xs text-gray-400">(you)</span>
                    )}
                  </p>
                  <p className="text-xs text-gray-500">
                    Total in: {formatZAR(m.totalContributed)}
                    {m.received > 0 && ` · Received: ${formatZAR(m.received)}`}
                  </p>
                </div>
              </div>
              <div className="text-right">
                {m.status === "PENDING" ? (
                  <Badge tone="amber">Pending</Badge>
                ) : m.paidUp ? (
                  <Badge tone="green">Paid</Badge>
                ) : (
                  <Badge tone="red">
                    Owes {formatZAR(m.outstandingThisCycle)}
                  </Badge>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
