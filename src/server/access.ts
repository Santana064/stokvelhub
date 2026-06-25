import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

/** Thrown by guards; mapped to HTTP status codes in route handlers. */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function getCurrentUser() {
  const session = await auth();
  return session?.user ?? null;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, "You must be signed in");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") throw new HttpError(403, "Admins only");
  return user;
}

/** Active membership for the current user in a stokvel, or throw. */
export async function requireMembership(stokvelId: string) {
  const user = await requireUser();
  const membership = await prisma.membership.findUnique({
    where: { userId_stokvelId: { userId: user.id, stokvelId } },
  });
  if (!membership || membership.status === "REMOVED") {
    throw new HttpError(403, "You are not a member of this stokvel");
  }
  return { user, membership };
}

/** Require that the current user is an ADMIN of the given stokvel. */
export async function requireStokvelAdmin(stokvelId: string) {
  const { user, membership } = await requireMembership(stokvelId);
  if (membership.role !== "ADMIN") {
    throw new HttpError(403, "Only the group treasurer can do that");
  }
  return { user, membership };
}
