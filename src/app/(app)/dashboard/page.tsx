import Link from "next/link";
import { requireUser } from "@/server/access";
import { listStokvelsForUser } from "@/server/stokvels";
import { Badge, Card } from "@/components/ui";
import { formatZAR } from "@/lib/money";
import { DashboardActions } from "./dashboard-actions";

export default async function DashboardPage() {
  const user = await requireUser();
  const stokvels = await listStokvelsForUser(user.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My stokvels</h1>
          <p className="text-sm text-gray-500">
            Create a new group or join one with a code.
          </p>
        </div>
        <DashboardActions />
      </div>

      {stokvels.length === 0 ? (
        <Card className="text-center">
          <p className="text-base font-semibold text-gray-900">
            You&apos;re not in any stokvel yet
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Create your own group or join an existing one with a join code.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {stokvels.map((s) => (
            <Link key={s.id} href={`/stokvels/${s.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-semibold text-gray-900">{s.name}</h2>
                    <p className="text-xs uppercase tracking-wide text-gray-400">
                      {s.type.toLowerCase()}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {s.role === "ADMIN" && <Badge tone="gold">Treasurer</Badge>}
                    {s.status === "PENDING" && (
                      <Badge tone="amber">Pending approval</Badge>
                    )}
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-gray-500">
                    {s.memberCount} member{s.memberCount === 1 ? "" : "s"}
                  </span>
                  <span className="font-semibold text-gray-900">
                    {formatZAR(s.contributionAmount)}/mo
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
