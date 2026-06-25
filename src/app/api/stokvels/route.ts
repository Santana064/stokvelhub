import { handle } from "@/lib/api";
import { requireUser } from "@/server/access";
import { createStokvelSchema } from "@/lib/validators";
import { createStokvel, listStokvelsForUser } from "@/server/stokvels";

export async function GET() {
  return handle(async () => {
    const user = await requireUser();
    const stokvels = await listStokvelsForUser(user.id);
    return { stokvels };
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    const user = await requireUser();
    const data = createStokvelSchema.parse(await req.json());
    const stokvel = await createStokvel(user.id, data);
    return { stokvel: { id: stokvel.id, joinCode: stokvel.joinCode } };
  });
}
