"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function StokvelTabs({
  stokvelId,
  isAdmin,
}: {
  stokvelId: string;
  isAdmin: boolean;
}) {
  const pathname = usePathname();
  const base = `/stokvels/${stokvelId}`;

  const tabs = [
    { href: base, label: "Overview" },
    { href: `${base}/members`, label: "Members" },
    { href: `${base}/payouts`, label: "Payouts" },
    ...(isAdmin ? [{ href: `${base}/settings`, label: "Settings" }] : []),
  ];

  return (
    <div className="flex gap-1 overflow-x-auto border-b border-gray-200">
      {tabs.map((t) => {
        const active =
          t.href === base ? pathname === base : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={cn(
              "whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium",
              active
                ? "border-brand-600 text-brand-700"
                : "border-transparent text-gray-500 hover:text-gray-800",
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
