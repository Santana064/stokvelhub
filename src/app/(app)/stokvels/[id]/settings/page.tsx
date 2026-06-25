import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/server/access";
import { toNumber } from "@/lib/money";
import { stokvelLimits } from "@/server/stokvels";
import { SettingsForm } from "./settings-form";

export default async function SettingsPage({
  params,
}: {
  params: { id: string };
}) {
  const { membership } = await requireMembership(params.id);
  if (membership.role !== "ADMIN") {
    redirect(`/stokvels/${params.id}`);
  }

  const stokvel = await prisma.stokvel.findUniqueOrThrow({
    where: { id: params.id },
    include: {
      subscription: true,
      _count: { select: { memberships: { where: { status: "ACTIVE" } } } },
    },
  });

  return (
    <SettingsForm
      stokvelId={stokvel.id}
      initial={{
        name: stokvel.name,
        type: stokvel.type,
        payoutType: stokvel.payoutType,
        contributionAmount: toNumber(stokvel.contributionAmount),
        description: stokvel.description ?? "",
      }}
      subscriptionStatus={stokvel.subscriptionStatus}
      activeMembers={stokvel._count.memberships}
      freeLimit={stokvelLimits.FREE_MEMBER_LIMIT}
      priceZar={Number(process.env.SUBSCRIPTION_PRICE_ZAR ?? "49")}
      currentPeriodEnd={
        stokvel.subscription?.currentPeriodEnd?.toISOString() ?? null
      }
    />
  );
}
