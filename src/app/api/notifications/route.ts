export const dynamic = "force-dynamic";

import { handle } from "@/lib/api";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/access";

export async function GET() {
  return handle(async () => {
    const user = await requireUser();
    const notifications = await prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    });
    const unread = notifications.filter((n) => !n.readAt).length;
    return { notifications, unread };
  });
}

// Mark all as read.
export async function POST() {
  return handle(async () => {
    const user = await requireUser();
    await prisma.notification.updateMany({
      where: { userId: user.id, readAt: null },
      data: { readAt: new Date() },
    });
    return { ok: true };
  });
}
