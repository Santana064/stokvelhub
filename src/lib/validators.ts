import { z } from "zod";

// Shared input validation schemas (used by API routes and forms).

export const registerSchema = z.object({
  name: z.string().min(2, "Please enter your name").max(80),
  email: z.string().email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?27|0)[0-9]{9}$/, "Enter a valid SA phone number")
    .optional()
    .or(z.literal("")),
  password: z.string().min(8, "Password must be at least 8 characters"),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const stokvelTypeEnum = z.enum([
  "SAVINGS",
  "GROCERY",
  "BURIAL",
  "INVESTMENT",
  "OTHER",
]);

export const payoutTypeEnum = z.enum(["ROTATIONAL", "POOLED"]);

export const createStokvelSchema = z.object({
  name: z.string().min(2, "Group name is too short").max(80),
  type: stokvelTypeEnum.default("SAVINGS"),
  description: z.string().max(500).optional().or(z.literal("")),
  contributionAmount: z.coerce
    .number()
    .positive("Contribution must be greater than zero")
    .max(1_000_000),
  payoutType: payoutTypeEnum.default("ROTATIONAL"),
  cycleStart: z.coerce.date().optional(),
});
export type CreateStokvelInput = z.infer<typeof createStokvelSchema>;

export const updateStokvelSchema = createStokvelSchema.partial();

export const joinStokvelSchema = z.object({
  joinCode: z.string().trim().min(4, "Enter a valid join code").max(12),
});

export const recordContributionSchema = z.object({
  membershipId: z.string().min(1),
  amount: z.coerce.number().positive().max(1_000_000),
  cycleMonth: z
    .string()
    .regex(/^\d{4}-\d{2}$/, "Cycle month must look like 2026-06"),
  method: z.enum(["CASH", "ONLINE"]).default("CASH"),
  status: z.enum(["PENDING", "CONFIRMED"]).default("CONFIRMED"),
  note: z.string().max(280).optional().or(z.literal("")),
});

export const schedulePayoutSchema = z.object({
  recipientMembershipId: z.string().min(1),
  amount: z.coerce.number().positive().max(10_000_000),
  scheduledFor: z.coerce.date(),
  note: z.string().max(280).optional().or(z.literal("")),
});

export const updateMembershipSchema = z.object({
  status: z.enum(["PENDING", "ACTIVE", "REMOVED"]).optional(),
  role: z.enum(["ADMIN", "MEMBER"]).optional(),
});
