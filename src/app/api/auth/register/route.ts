import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { handle } from "@/lib/api";
import { HttpError } from "@/server/access";
import { registerSchema } from "@/lib/validators";

export async function POST(req: Request) {
  return handle(async () => {
    const body = await req.json();
    const data = registerSchema.parse(body);
    const email = data.email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new HttpError(409, "An account with that email already exists");
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email,
        phone: data.phone || null,
        passwordHash,
      },
      select: { id: true, name: true, email: true },
    });

    return { user };
  });
}
