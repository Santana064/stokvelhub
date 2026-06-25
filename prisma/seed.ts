import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

/**
 * Seed data for local development / demos.
 * Logins (all password: "password123"):
 *   - admin@stokvelhub.co.za   (platform ADMIN + treasurer of demo group)
 *   - thandi@example.com       (member)
 *   - sipho@example.com        (member)
 *   - naledi@example.com       (member, pending approval)
 */
async function main() {
  const passwordHash = await bcrypt.hash("password123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@stokvelhub.co.za" },
    update: {},
    create: {
      name: "Lerato Mokoena",
      email: "admin@stokvelhub.co.za",
      phone: "0821112222",
      passwordHash,
      role: "ADMIN",
    },
  });

  const members = await Promise.all(
    [
      { name: "Thandi Nkosi", email: "thandi@example.com", phone: "0823334444" },
      { name: "Sipho Dlamini", email: "sipho@example.com", phone: "0825556666" },
      { name: "Naledi Khumalo", email: "naledi@example.com", phone: "0827778888" },
    ].map((m) =>
      prisma.user.upsert({
        where: { email: m.email },
        update: {},
        create: { ...m, passwordHash },
      }),
    ),
  );

  // Reset any existing demo group so the seed is idempotent.
  await prisma.stokvel.deleteMany({ where: { joinCode: "DEMO24" } });

  const stokvel = await prisma.stokvel.create({
    data: {
      name: "Ubuntu Savings Club",
      type: "SAVINGS",
      description:
        "A monthly savings stokvel for our community. We pay out on a rotational basis.",
      contributionAmount: 500,
      payoutType: "ROTATIONAL",
      joinCode: "DEMO24",
      createdById: admin.id,
      memberships: {
        create: [
          { userId: admin.id, role: "ADMIN", status: "ACTIVE" },
          { userId: members[0].id, role: "MEMBER", status: "ACTIVE" },
          { userId: members[1].id, role: "MEMBER", status: "ACTIVE" },
          { userId: members[2].id, role: "MEMBER", status: "PENDING" },
        ],
      },
    },
    include: { memberships: { include: { user: true } } },
  });

  const active = stokvel.memberships.filter((m) => m.status === "ACTIVE");
  const cycle = new Date().toISOString().slice(0, 7); // e.g. 2026-06

  // Confirmed contributions for active members this cycle.
  for (const m of active) {
    await prisma.contribution.create({
      data: {
        stokvelId: stokvel.id,
        membershipId: m.id,
        amount: 500,
        cycleMonth: cycle,
        method: "CASH",
        status: "CONFIRMED",
        recordedById: admin.id,
      },
    });
  }

  // A scheduled payout to the first member.
  await prisma.payout.create({
    data: {
      stokvelId: stokvel.id,
      recipientMembershipId: active[1].id,
      amount: 1500,
      scheduledFor: new Date(Date.now() + 7 * 24 * 3600 * 1000),
      status: "SCHEDULED",
      recordedById: admin.id,
    },
  });

  console.log("Seed complete.");
  console.log("Demo group join code: DEMO24");
  console.log("Login: admin@stokvelhub.co.za / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
