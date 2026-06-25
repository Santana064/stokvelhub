"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge, Button, Card } from "@/components/ui";
import { initials } from "@/lib/utils";
import { apiFetch } from "@/lib/client";

interface Member {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "ADMIN" | "MEMBER";
  status: "PENDING" | "ACTIVE" | "REMOVED";
}

export function MembersList({
  members,
  isAdmin,
  myMembershipId,
}: {
  members: Member[];
  isAdmin: boolean;
  myMembershipId: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function act(
    id: string,
    body: { status?: string; role?: string },
  ) {
    setBusy(id);
    setError(null);
    try {
      await apiFetch(`/api/memberships/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy(null);
    }
  }

  const pending = members.filter((m) => m.status === "PENDING");
  const active = members.filter((m) => m.status === "ACTIVE");

  return (
    <div className="space-y-5">
      {error && <p className="text-sm text-red-600">{error}</p>}

      {isAdmin && pending.length > 0 && (
        <Card className="p-0">
          <div className="border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-gray-900">
              Join requests ({pending.length})
            </h2>
          </div>
          <div className="divide-y divide-gray-100">
            {pending.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between px-5 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">{m.name}</p>
                  <p className="text-xs text-gray-500">{m.email}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    disabled={busy === m.id}
                    onClick={() => act(m.id, { status: "ACTIVE" })}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busy === m.id}
                    onClick={() => act(m.id, { status: "REMOVED" })}
                  >
                    Decline
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="p-0">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-gray-900">
            Members ({active.length})
          </h2>
        </div>
        <div className="divide-y divide-gray-100">
          {active.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between gap-3 px-5 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800">
                  {initials(m.name)}
                </span>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {m.name}
                    {m.id === myMembershipId && (
                      <span className="ml-1 text-xs text-gray-400">(you)</span>
                    )}
                  </p>
                  <p className="text-xs text-gray-500">
                    {m.phone ? `${m.email} · ${m.phone}` : m.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {m.role === "ADMIN" ? (
                  <Badge tone="gold">Treasurer</Badge>
                ) : (
                  <Badge>Member</Badge>
                )}
                {isAdmin && m.id !== myMembershipId && (
                  <div className="flex gap-1">
                    {m.role === "MEMBER" ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy === m.id}
                        onClick={() => act(m.id, { role: "ADMIN" })}
                      >
                        Make treasurer
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy === m.id}
                        onClick={() => act(m.id, { role: "MEMBER" })}
                      >
                        Make member
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={busy === m.id}
                      onClick={() => act(m.id, { status: "REMOVED" })}
                    >
                      Remove
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
