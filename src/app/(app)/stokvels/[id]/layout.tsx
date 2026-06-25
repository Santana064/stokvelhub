import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/server/access";
import { StokvelTabs } from "@/components/stokvel-tabs";
import { Badge } from "@/components/ui";

export default async function StokvelLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) {
  const user = await getCurrentUser();
  const membership = user
    ? await prisma.membership.findUnique({
        where: { userId_stokvelId: { userId: user.id, stokvelId: params.id } },
        include: { stokvel: true },
      })
    : null;

  if (!membership || membership.status === "REMOVED") {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center">
        <p className="text-base font-semibold text-gray-900">
          You don&apos;t have access to this stokvel
        </p>
        <p className="mt-1 text-sm text-gray-500">
          Ask the treasurer for the join code.
        </p>
        <Link
          href="/dashboard"
          className="mt-4 inline-block font-semibold text-brand-700"
        >
          ← Back to my stokvels
        </Link>
      </div>
    );
  }

  const isAdmin = membership.role === "ADMIN";

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/dashboard"
          className="text-sm font-medium text-gray-500 hover:text-brand-700"
        >
          ← My stokvels
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">
            {membership.stokvel.name}
          </h1>
          {isAdmin && <Badge tone="gold">Treasurer</Badge>}
          {membership.status === "PENDING" && (
            <Badge tone="amber">Pending approval</Badge>
          )}
          {membership.stokvel.subscriptionStatus === "ACTIVE" && (
            <Badge tone="green">Standard plan</Badge>
          )}
        </div>
      </div>

      <StokvelTabs stokvelId={params.id} isAdmin={isAdmin} />

      {membership.status === "PENDING" ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center text-sm text-amber-800">
          Your membership is awaiting approval from the treasurer.
        </div>
      ) : (
        children
      )}
    </div>
  );
}
