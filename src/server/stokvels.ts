import { prisma } from "@/lib/db";
import { generateJoinCode } from "@/lib/utils";
import { toNumber } from "@/lib/money";
import type { CreateStokvelInput } from "@/lib/validators";

const FREE_MEMBER_LIMIT = 5;

/** Create a stokvel and make the creator its ADMIN member. */
export async function createStokvel(userId: string, input: CreateStokvelInput) {
  // Ensure a unique join code (retry a few times on the rare collision).
  let joinCode = generateJoinCode();
  for (let i = 0; i < 5; i += 1) {
    const existing = await prisma.stokvel.findUnique({ where: { joinCode } });
    if (!existing) break;
    joinCode = generateJoinCode();
  }

  const stokvel = await prisma.stokvel.create({
    data: {
      name: input.name,
      type: input.type,
      description: input.description || null,
      contributionAmount: input.contributionAmount,
      payoutType: input.payoutType,
      cycleStart: input.cycleStart ?? new Date(),
      joinCode,
      createdById: userId,
      memberships: {
        create: { userId, role: "ADMIN", status: "ACTIVE" },
      },
      auditLogs: {
        create: { actorId: userId, action: "stokvel.created" },
      },
    },
    include: { memberships: true },
  });

  return stokvel;
}

/** All stokvels the user is an active/pending member of, with quick stats. */
export async function listStokvelsForUser(userId: string) {
  const memberships = await prisma.membership.findMany({
    where: { userId, status: { not: "REMOVED" } },
    include: {
      stokvel: {
        include: {
          _count: { select: { memberships: { where: { status: "ACTIVE" } } } },
        },
      },
    },
    orderBy: { joinedAt: "desc" },
  });

  return memberships.map((m) => ({
    membershipId: m.id,
    role: m.role,
    status: m.status,
    id: m.stokvel.id,
    name: m.stokvel.name,
    type: m.stokvel.type,
    contributionAmount: toNumber(m.stokvel.contributionAmount),
    memberCount: m.stokvel._count.memberships,
    subscriptionStatus: m.stokvel.subscriptionStatus,
  }));
}

export async function joinStokvelByCode(userId: string, joinCode: string) {
  const stokvel = await prisma.stokvel.findUnique({
    where: { joinCode: joinCode.toUpperCase() },
    include: {
      _count: { select: { memberships: { where: { status: "ACTIVE" } } } },
    },
  });
  if (!stokvel) return { error: "No stokvel found for that code" as const };

  const existing = await prisma.membership.findUnique({
    where: { userId_stokvelId: { userId, stokvelId: stokvel.id } },
  });
  if (existing && existing.status !== "REMOVED") {
    return { error: "You have already joined this stokvel" as const };
  }

  // Enforce the freemium member cap unless the group is subscribed.
  if (
    stokvel.subscriptionStatus === "FREE" &&
    stokvel._count.memberships >= FREE_MEMBER_LIMIT
  ) {
    return {
      error:
        "This group has reached the free plan limit. The treasurer must upgrade to add more members." as const,
    };
  }

  const membership = existing
    ? await prisma.membership.update({
        where: { id: existing.id },
        data: { status: "PENDING", role: "MEMBER" },
      })
    : await prisma.membership.create({
        data: { userId, stokvelId: stokvel.id, status: "PENDING" },
      });

  await prisma.auditLog.create({
    data: {
      stokvelId: stokvel.id,
      actorId: userId,
      action: "membership.requested",
    },
  });

  return { stokvelId: stokvel.id, membershipId: membership.id };
}

/** Full detail + computed summary for a stokvel dashboard. */
export async function getStokvelDetail(stokvelId: string) {
  const stokvel = await prisma.stokvel.findUnique({
    where: { id: stokvelId },
    include: {
      memberships: {
        where: { status: { not: "REMOVED" } },
        include: { user: { select: { id: true, name: true, email: true, image: true } } },
        orderBy: { joinedAt: "asc" },
      },
      subscription: true,
    },
  });
  if (!stokvel) return null;

  return stokvel;
}

export const stokvelLimits = { FREE_MEMBER_LIMIT };
