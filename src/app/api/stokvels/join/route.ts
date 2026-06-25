import { handle } from "@/lib/api";
import { requireUser, HttpError } from "@/server/access";
import { joinStokvelSchema } from "@/lib/validators";
import { joinStokvelByCode } from "@/server/stokvels";

export async function POST(req: Request) {
  return handle(async () => {
    const user = await requireUser();
    const { joinCode } = joinStokvelSchema.parse(await req.json());
    const result = await joinStokvelByCode(user.id, joinCode);
    if ("error" in result && result.error) {
      throw new HttpError(400, result.error);
    }
    return result;
  });
}
