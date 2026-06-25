import { prisma } from "@/lib/db";
import { toNumber, currentCycleMonth } from "@/lib/money";

/**
 * Compute a transparent ledger and summary for a stokvel: how much each member
 * has contributed, who owes for the current cycle, totals collected and paid
 * out, and the current pool balance.
 */
export async function getLedger(stokvelId: string) {
  const [stokvel, memberships, contributions, payouts] = await Promise.all([
    prisma.stokvel.findUniqueOrThrow({ where: { id: stokvelId } }),
    prisma.membership.findMany({
      where: { stokvelId, status: { not: "REMOVED" } },
      include: { user: { select: { id: true, name: true, email: true, image: true } } },
      orderBy: { joinedAt: "asc" },
    }),
    prisma.contribution.findMany({
      where: { stokvelId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.payout.findMany({
      where: { stokvelId },
      orderBy: { scheduledFor: "desc" },
    }),
  ]);

  const cycle = currentCycleMonth();
  const expected = toNumber(stokvel.contributionAmount);

  const perMember = memberships.map((m) => {
    const mine = contributions.filter(
      (c) => c.membershipId === m.id && c.status === "CONFIRMED",
    );
    const totalContributed = mine.reduce((sum, c) => sum + toNumber(c.amount), 0);
    const paidThisCycle = mine
      .filter((c) => c.cycleMonth === cycle)
      .reduce((sum, c) => sum + toNumber(c.amount), 0);
    const received = payouts
      .filter((p) => p.recipientMembershipId === m.id && p.status === "PAID")
      .reduce((sum, p) => sum + toNumber(p.amount), 0);

    return {
      membershipId: m.id,
      role: m.role,
      status: m.status,
      user: m.user,
      totalContributed,
      paidThisCycle,
      received,
      outstandingThisCycle: Math.max(expected - paidThisCycle, 0),
      paidUp: paidThisCycle >= expected,
    };
  });

  const totalCollected = contributions
    .filter((c) => c.status === "CONFIRMED")
    .reduce((sum, c) => sum + toNumber(c.amount), 0);
  const totalPaidOut = payouts
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + toNumber(p.amount), 0);

  const activeMembers = memberships.filter((m) => m.status === "ACTIVE").length;
  const collectedThisCycle = perMember.reduce(
    (sum, m) => sum + m.paidThisCycle,
    0,
  );

  return {
    cycle,
    expectedPerMember: expected,
    summary: {
      totalCollected,
      totalPaidOut,
      poolBalance: totalCollected - totalPaidOut,
      activeMembers,
      collectedThisCycle,
      expectedThisCycle: expected * activeMembers,
      arrearsCount: perMember.filter((m) => m.status === "ACTIVE" && !m.paidUp)
        .length,
    },
    members: perMember,
    contributions,
    payouts,
  };
}
