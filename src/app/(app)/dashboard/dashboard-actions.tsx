"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Label, Select, Textarea } from "@/components/ui";
import { Modal } from "@/components/modal";

export function DashboardActions() {
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);

  return (
    <div className="flex gap-2">
      <Button variant="secondary" onClick={() => setShowJoin(true)}>
        Join with code
      </Button>
      <Button onClick={() => setShowCreate(true)}>Create stokvel</Button>

      {showCreate && <CreateModal onClose={() => setShowCreate(false)} />}
      {showJoin && <JoinModal onClose={() => setShowJoin(false)} />}
    </div>
  );
}

function CreateModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    type: "SAVINGS",
    contributionAmount: "",
    payoutType: "ROTATIONAL",
    description: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/stokvels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Could not create the stokvel.");
      return;
    }
    onClose();
    router.push(`/stokvels/${data.stokvel.id}`);
    router.refresh();
  }

  return (
    <Modal title="Create a stokvel" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label htmlFor="name">Group name</Label>
          <Input
            id="name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Ubuntu Savings Club"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="type">Type</Label>
            <Select
              id="type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="SAVINGS">Savings</option>
              <option value="GROCERY">Grocery</option>
              <option value="BURIAL">Burial society</option>
              <option value="INVESTMENT">Investment</option>
              <option value="OTHER">Other</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="payoutType">Payout</Label>
            <Select
              id="payoutType"
              value={form.payoutType}
              onChange={(e) => setForm({ ...form, payoutType: e.target.value })}
            >
              <option value="ROTATIONAL">Rotational</option>
              <option value="POOLED">Pooled</option>
            </Select>
          </div>
        </div>
        <div>
          <Label htmlFor="amount">Monthly contribution (R)</Label>
          <Input
            id="amount"
            type="number"
            min={1}
            step="0.01"
            required
            value={form.contributionAmount}
            onChange={(e) =>
              setForm({ ...form, contributionAmount: e.target.value })
            }
            placeholder="500"
          />
        </div>
        <div>
          <Label htmlFor="description">Description (optional)</Label>
          <Textarea
            id="description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="What is this stokvel for?"
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Creating…" : "Create"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function JoinModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/stokvels/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ joinCode: code }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Could not join. Check the code and try again.");
      return;
    }
    setDone(true);
    router.refresh();
  }

  return (
    <Modal title="Join a stokvel" onClose={onClose}>
      {done ? (
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Request sent! The treasurer will approve you shortly. You&apos;ll get
            a notification once you&apos;re in.
          </p>
          <div className="flex justify-end">
            <Button onClick={onClose}>Done</Button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="code">Join code</Label>
            <Input
              id="code"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. DEMO24"
              className="uppercase tracking-widest"
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Joining…" : "Request to join"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
