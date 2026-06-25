import { prisma } from "@/lib/db";
import { requireMembership } from "@/server/access";
import { MembersList } from "./members-list";

export default async function MembersPage({
  params,
}: {
  params: { id: string };
}) {
  const { membership } = await requireMembership(params.id);
  const members = await prisma.membership.findMany({
    where: { stokvelId: params.id, status: { not: "REMOVED" } },
    include: { user: { select: { name: true, email: true, phone: true } } },
    orderBy: [{ status: "asc" }, { joinedAt: "asc" }],
  });

  return (
    <MembersList
      isAdmin={membership.role === "ADMIN"}
      myMembershipId={membership.id}
      members={members.map((m) => ({
        id: m.id,
        name: m.user.name ?? m.user.email,
        email: m.user.email,
        phone: m.user.phone,
        role: m.role,
        status: m.status,
      }))}
    />
  );
}
