import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/access";
import { prisma } from "@/lib/db";
import { toNumber, formatZAR } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { Badge, Card, StatCard } from "@/components/ui";

export const metadata = { title: "Admin" };

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const price = Number(process.env.SUBSCRIPTION_PRICE_ZAR ?? "49.00");

  const [
    users,
    stokvelCount,
    activeSubs,
    contributions,
    payouts,
    groups,
    recentUsers,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.stokvel.count(),
    prisma.stokvel.count({ where: { subscriptionStatus: "ACTIVE" } }),
    prisma.contribution.aggregate({
      _sum: { amount: true },
      where: { status: "CONFIRMED" },
    }),
    prisma.payout.aggregate({
      _sum: { amount: true },
      where: { status: "PAID" },
    }),
    prisma.stokvel.findMany({
      take: 50,
      orderBy: { createdAt: "desc" },
      include: {
        createdBy: { select: { name: true, email: true } },
        _count: { select: { memberships: { where: { status: "ACTIVE" } } } },
      },
    }),
    prisma.user.findMany({
      take: 50,
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { memberships: true } } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Platform admin</h1>
        <p className="text-sm text-gray-500">
          StokvelHub overview across all groups and users.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Users" value={String(users)} />
        <StatCard label="Stokvels" value={String(stokvelCount)} />
        <StatCard
          label="Active subscriptions"
          value={String(activeSubs)}
          hint={`${formatZAR(activeSubs * price)} MRR`}
        />
        <StatCard
          label="Total collected"
          value={formatZAR(toNumber(contributions._sum.amount))}
          hint={`${formatZAR(toNumber(payouts._sum.amount))} paid out`}
        />
      </div>

      <Card className="p-0">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-gray-900">Groups</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {groups.map((g) => (
            <div
              key={g.id}
              className="flex items-center justify-between gap-3 px-5 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gray-900">
                  {g.name}
                </p>
                <p className="truncate text-xs text-gray-500">
                  {g.createdBy.name ?? g.createdBy.email} · {formatDate(g.createdAt)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="text-xs text-gray-500">
                  {g._count.memberships} members
                </span>
                {g.subscriptionStatus === "ACTIVE" ? (
                  <Badge tone="green">Paid</Badge>
                ) : (
                  <Badge>Free</Badge>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-0">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-gray-900">Users</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {recentUsers.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between gap-3 px-5 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gray-900">
                  {u.name ?? "—"}
                </p>
                <p className="truncate text-xs text-gray-500">{u.email}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="text-xs text-gray-500">
                  {u._count.memberships} groups
                </span>
                {u.role === "ADMIN" && <Badge tone="gold">Admin</Badge>}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
