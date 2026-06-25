import { Prisma } from "@prisma/client";

/**
 * Helpers for working with monetary amounts. We store money as Prisma Decimal
 * in the database and convert to/from plain numbers at the edges. South African
 * Rand (ZAR) is the only currency for now.
 */

export type DecimalLike = Prisma.Decimal | number | string;

export function toNumber(value: DecimalLike | null | undefined): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === "number") return value;
  return Number(value.toString());
}

const zarFormatter = new Intl.NumberFormat("en-ZA", {
  style: "currency",
  currency: "ZAR",
  minimumFractionDigits: 2,
});

export function formatZAR(value: DecimalLike | null | undefined): string {
  return zarFormatter.format(toNumber(value));
}

/** Current cycle month as an ISO year-month string, e.g. "2026-06". */
export function currentCycleMonth(date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function formatCycleMonth(cycleMonth: string): string {
  const [year, month] = cycleMonth.split("-").map(Number);
  if (!year || !month) return cycleMonth;
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-ZA", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
