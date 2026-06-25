"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

/** Shows a small banner after returning from a PayFast payment redirect. */
export function PaymentToast() {
  const params = useSearchParams();
  const payment = params.get("payment");
  const subscription = params.get("subscription");
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 6000);
    return () => clearTimeout(t);
  }, [payment, subscription]);

  const status = payment ?? subscription;
  if (!status || !visible) return null;

  const success = status === "success";
  return (
    <div
      className={
        success
          ? "rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800"
          : "rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
      }
    >
      {success
        ? "Payment received. It may take a moment to reflect while we confirm with PayFast."
        : "Payment was cancelled. No money was taken."}
    </div>
  );
}
