import { handle } from "@/lib/api";
import { requireMembership } from "@/server/access";
import { getLedger } from "@/server/ledger";

type Params = { params: { id: string } };

export async function GET(_req: Request, { params }: Params) {
  return handle(async () => {
    await requireMembership(params.id);
    const ledger = await getLedger(params.id);
    return ledger;
  });
}
