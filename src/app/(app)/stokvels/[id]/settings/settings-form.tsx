"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Card,
  Input,
  Label,
  Select,
  Textarea,
} from "@/components/ui";
import { Modal } from "@/components/modal";
import { formatZAR } from "@/lib/money";
import { apiFetch, postToPayfast } from "@/lib/client";

interface Initial {
  name: string;
  type: string;
  payoutType: string;
  contributionAmount: number;
  description: string;
}

export function SettingsForm({
  stokvelId,
  initial,
  subscriptionStatus,
  activeMembers,
  freeLimit,
  priceZar,
  currentPeriodEnd,
}: {
  stokvelId: string;
  initial: Initial;
  subscriptionStatus: string;
  activeMembers: number;
  freeLimit: number;
  priceZar: number;
  currentPeriodEnd: string | null;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: initial.name,
    type: initial.type,
    payoutType: initial.payoutType,
    contributionAmount: String(initial.contributionAmount),
    description: initial.description,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [upgrading, setUpgrading] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    setSaved(false);
    try {
      await apiFetch(`/api/stokvels/${stokvelId}`, {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      setSaved(true);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save changes");
    } finally {
      setSaving(false);
    }
  }

  async function upgrade() {
    setError(null);
    setUpgrading(true);
    try {
      const { url, fields } = await apiFetch<{
        url: string;
        fields: Record<string, string>;
      }>("/api/subscriptions/initiate", {
        method: "POST",
        body: JSON.stringify({ stokvelId }),
      });
      postToPayfast(url, fields);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start upgrade");
      setUpgrading(false);
    }
  }

  const isActive = subscriptionStatus === "ACTIVE";

  return (
    <div className="space-y-5">
      {/* Subscription / plan */}
      <Card>
        <h2 className="font-semibold text-gray-900">Plan</h2>
        {isActive ? (
          <div className="mt-2 space-y-1">
            <p className="text-sm text-brand-700">
              Standard plan active — unlimited members.
            </p>
            {currentPeriodEnd && (
              <p className="text-xs text-gray-500">
                Renews{" "}
                {new Date(currentPeriodEnd).toLocaleDateString("en-ZA", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            )}
          </div>
        ) : (
          <div className="mt-2">
            <p className="text-sm text-gray-600">
              Free plan — {activeMembers}/{freeLimit} members used. Upgrade to{" "}
              <span className="font-semibold">{formatZAR(priceZar)}/month</span>{" "}
              for unlimited members, WhatsApp reminders and exports.
            </p>
            <Button className="mt-3" onClick={upgrade} disabled={upgrading}>
              {upgrading ? "Redirecting…" : `Upgrade for ${formatZAR(priceZar)}/mo`}
            </Button>
          </div>
        )}
      </Card>

      {/* Group settings */}
      <Card>
        <h2 className="font-semibold text-gray-900">Group settings</h2>
        <form onSubmit={save} className="mt-3 space-y-4">
          <div>
            <Label htmlFor="name">Group name</Label>
            <Input
              id="name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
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
                onChange={(e) =>
                  setForm({ ...form, payoutType: e.target.value })
                }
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
            />
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex items-center gap-3">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
            {saved && <span className="text-sm text-brand-700">Saved!</span>}
          </div>
        </form>
      </Card>

      {/* Export */}
      <Card>
        <h2 className="font-semibold text-gray-900">Export</h2>
        <p className="mt-1 text-sm text-gray-600">
          Download all contributions as a CSV for your records.
        </p>
        <a
          href={`/api/stokvels/${stokvelId}/export`}
          className="mt-3 inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-white px-4 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
        >
          Download CSV
        </a>
      </Card>

      {/* Danger zone */}
      <Card className="border-red-100">
        <h2 className="font-semibold text-red-700">Danger zone</h2>
        <p className="mt-1 text-sm text-gray-600">
          Deleting a stokvel removes all its members, contributions and payouts.
          This cannot be undone.
        </p>
        <Button
          variant="danger"
          className="mt-3"
          onClick={() => setShowDelete(true)}
        >
          Delete stokvel
        </Button>
      </Card>

      {showDelete && (
        <DeleteModal
          stokvelId={stokvelId}
          name={initial.name}
          onClose={() => setShowDelete(false)}
        />
      )}
    </div>
  );
}

function DeleteModal({
  stokvelId,
  name,
  onClose,
}: {
  stokvelId: string;
  name: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setError(null);
    setLoading(true);
    try {
      await apiFetch(`/api/stokvels/${stokvelId}`, { method: "DELETE" });
      router.push("/dashboard");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete");
      setLoading(false);
    }
  }

  return (
    <Modal title="Delete this stokvel?" onClose={onClose}>
      <p className="text-sm text-gray-600">
        Type <span className="font-semibold">{name}</span> to confirm.
      </p>
      <Input
        className="mt-3"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
      />
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="danger"
          disabled={confirm !== name || loading}
          onClick={remove}
        >
          {loading ? "Deleting…" : "Delete forever"}
        </Button>
      </div>
    </Modal>
  );
}
