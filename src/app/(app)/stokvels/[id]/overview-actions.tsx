"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Input, Label, Select } from "@/components/ui";
import { Modal } from "@/components/modal";
import { apiFetch, postToPayfast } from "@/lib/client";

interface MemberOption {
  membershipId: string;
  name: string;
  status: string;
}

export function OverviewActions({
  stokvelId,
  isAdmin,
  myMembershipId,
  members,
  cycle,
  expectedPerMember,
  joinCode,
}: {
  stokvelId: string;
  isAdmin: boolean;
  myMembershipId: string;
  members: MemberOption[];
  cycle: string;
  expectedPerMember: number;
  joinCode?: string;
}) {
  const router = useRouter();
  const [showRecord, setShowRecord] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function payOnline() {
    setError(null);
    setPaying(true);
    try {
      const { url, fields } = await apiFetch<{
        url: string;
        fields: Record<string, string>;
      }>("/api/payments/payfast/initiate", {
        method: "POST",
        body: JSON.stringify({ stokvelId, cycleMonth: cycle }),
      });
      postToPayfast(url, fields);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start payment");
      setPaying(false);
    }
  }

  function copyCode() {
    if (!joinCode) return;
    navigator.clipboard?.writeText(joinCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={payOnline} disabled={paying}>
          {paying ? "Redirecting…" : "Pay my contribution online"}
        </Button>
        {isAdmin && (
          <Button variant="secondary" onClick={() => setShowRecord(true)}>
            Record a contribution
          </Button>
        )}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}

      {isAdmin && joinCode && (
        <div className="flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3">
          <div>
            <p className="text-xs text-gray-500">Share this join code</p>
            <p className="text-lg font-bold tracking-widest text-brand-800">
              {joinCode}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={copyCode}>
            {copied ? "Copied!" : "Copy"}
          </Button>
        </div>
      )}

      {showRecord && (
        <RecordModal
          stokvelId={stokvelId}
          members={members.filter((m) => m.status === "ACTIVE")}
          defaultMembershipId={myMembershipId}
          cycle={cycle}
          expectedPerMember={expectedPerMember}
          onClose={() => setShowRecord(false)}
          onSaved={() => {
            setShowRecord(false);
            router.refresh();
          }}
        />
      )}
    </Card>
  );
}

function RecordModal({
  stokvelId,
  members,
  defaultMembershipId,
  cycle,
  expectedPerMember,
  onClose,
  onSaved,
}: {
  stokvelId: string;
  members: MemberOption[];
  defaultMembershipId: string;
  cycle: string;
  expectedPerMember: number;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    membershipId:
      members.find((m) => m.membershipId === defaultMembershipId)?.membershipId ??
      members[0]?.membershipId ??
      "",
    amount: String(expectedPerMember || ""),
    cycleMonth: cycle,
    method: "CASH",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await apiFetch(`/api/stokvels/${stokvelId}/contributions`, {
        method: "POST",
        body: JSON.stringify({ ...form, status: "CONFIRMED" }),
      });
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
      setLoading(false);
    }
  }

  return (
    <Modal title="Record a contribution" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label htmlFor="member">Member</Label>
          <Select
            id="member"
            value={form.membershipId}
            onChange={(e) => setForm({ ...form, membershipId: e.target.value })}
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
            <Label htmlFor="cycle">Cycle month</Label>
            <Input
              id="cycle"
              type="month"
              required
              value={form.cycleMonth}
              onChange={(e) => setForm({ ...form, cycleMonth: e.target.value })}
            />
          </div>
        </div>
        <div>
          <Label htmlFor="method">Method</Label>
          <Select
            id="method"
            value={form.method}
            onChange={(e) => setForm({ ...form, method: e.target.value })}
          >
            <option value="CASH">Cash</option>
            <option value="ONLINE">Online / EFT</option>
          </Select>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Saving…" : "Save"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
