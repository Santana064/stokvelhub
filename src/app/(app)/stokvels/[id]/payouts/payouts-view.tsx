"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge, Button, Card, Input, Label, Select } from "@/components/ui";
import { Modal } from "@/components/modal";
import { formatZAR } from "@/lib/money";
import { apiFetch } from "@/lib/client";

interface Payout {
  id: string;
  amount: number;
  status: "SCHEDULED" | "PAID" | "CANCELLED";
  scheduledFor: string;
  recipientName: string;
  note: string | null;
}

const statusTone: Record<Payout["status"], "green" | "amber" | "red"> = {
  PAID: "green",
  SCHEDULED: "amber",
  CANCELLED: "red",
};

export function PayoutsView({
  stokvelId,
  isAdmin,
  poolBalance,
  members,
  payouts,
}: {
  stokvelId: string;
  isAdmin: boolean;
  poolBalance: number;
  members: { membershipId: string; name: string }[];
  payouts: Payout[];
}) {
  const router = useRouter();
  const [showSchedule, setShowSchedule] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function update(id: string, status: string) {
    setBusy(id);
    setError(null);
    try {
      await apiFetch(`/api/payouts/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">Available pool balance</p>
          <p className="text-2xl font-bold text-gray-900">
            {formatZAR(poolBalance)}
          </p>
        </div>
        {isAdmin && (
          <Button onClick={() => setShowSchedule(true)}>Schedule payout</Button>
        )}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {payouts.length === 0 ? (
        <Card className="text-center text-sm text-gray-500">
          No payouts scheduled yet.
        </Card>
      ) : (
        <Card className="p-0">
          <div className="divide-y divide-gray-100">
            {payouts.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 px-5 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {p.recipientName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(p.scheduledFor).toLocaleDateString("en-ZA", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                    {p.note ? ` · ${p.note}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-gray-900">
                    {formatZAR(p.amount)}
                  </span>
                  <Badge tone={statusTone[p.status]}>
                    {p.status.toLowerCase()}
                  </Badge>
                  {isAdmin && p.status === "SCHEDULED" && (
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        disabled={busy === p.id}
                        onClick={() => update(p.id, "PAID")}
                      >
                        Mark paid
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy === p.id}
                        onClick={() => update(p.id, "CANCELLED")}
                      >
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {showSchedule && (
        <ScheduleModal
          stokvelId={stokvelId}
          members={members}
          defaultAmount={poolBalance}
          onClose={() => setShowSchedule(false)}
          onSaved={() => {
            setShowSchedule(false);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

function ScheduleModal({
  stokvelId,
  members,
  defaultAmount,
  onClose,
  onSaved,
}: {
  stokvelId: string;
  members: { membershipId: string; name: string }[];
  defaultAmount: number;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    recipientMembershipId: members[0]?.membershipId ?? "",
    amount: defaultAmount > 0 ? String(defaultAmount) : "",
    scheduledFor: new Date().toISOString().slice(0, 10),
    note: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await apiFetch(`/api/stokvels/${stokvelId}/payouts`, {
        method: "POST",
        body: JSON.stringify(form),
      });
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not schedule");
      setLoading(false);
    }
  }

  return (
    <Modal title="Schedule a payout" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label htmlFor="recipient">Recipient</Label>
          <Select
            id="recipient"
            value={form.recipientMembershipId}
            onChange={(e) =>
              setForm({ ...form, recipientMembershipId: e.target.value })
            }
          >
            {members.map((m) => (
              <option key={m.membershipId} value={m.membershipId}>
                {m.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="amount">Amount (R)</Label>
            <Input
              id="amount"
              type="number"
              min={1}
              step="0.01"
              required
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              required
              value={form.scheduledFor}
              onChange={(e) =>
                setForm({ ...form, scheduledFor: e.target.value })
              }
            />
          </div>
        </div>
        <div>
          <Label htmlFor="note">Note (optional)</Label>
          <Input
            id="note"
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            placeholder="June rotation"
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Saving…" : "Schedule"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
