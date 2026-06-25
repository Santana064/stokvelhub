import { prisma } from "@/lib/db";
import { requireMembership, HttpError } from "@/server/access";
import { toNumber } from "@/lib/money";
import { NextResponse } from "next/server";

type Params = { params: { id: string } };

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

// Export the contribution ledger as CSV (treasurer record keeping / credit apps).
export async function GET(_req: Request, { params }: Params) {
  try {
    await requireMembership(params.id);
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }

  const contributions = await prisma.contribution.findMany({
    where: { stokvelId: params.id },
    include: { membership: { include: { user: { select: { name: true, email: true } } } } },
    orderBy: { createdAt: "desc" },
  });

  const rows = [
    ["Date", "Member", "Email", "Cycle", "Amount (ZAR)", "Method", "Status"],
    ...contributions.map((c) => [
      new Date(c.createdAt).toISOString().slice(0, 10),
      c.membership.user.name ?? "",
      c.membership.user.email,
      c.cycleMonth,
      toNumber(c.amount).toFixed(2),
      c.method,
      c.status,
    ]),
  ];

  const csv = rows.map((r) => r.map((v) => csvEscape(String(v))).join(",")).join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="stokvel-${params.id}-ledger.csv"`,
    },
  });
}
