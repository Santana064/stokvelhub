import crypto from "crypto";

/**
 * Minimal PayFast helper.
 *
 * PayFast works by redirecting the buyer to a hosted payment page with a set of
 * signed form fields. After payment PayFast calls our ITN (Instant Transaction
 * Notification) webhook server-to-server, which we then verify.
 *
 * Docs: https://developers.payfast.co.za
 */

const SANDBOX = process.env.PAYFAST_MODE !== "live";

export const PAYFAST_PROCESS_URL = SANDBOX
  ? "https://sandbox.payfast.co.za/eng/process"
  : "https://www.payfast.co.za/eng/process";

const PAYFAST_VALIDATE_URL = SANDBOX
  ? "https://sandbox.payfast.co.za/eng/query/validate"
  : "https://www.payfast.co.za/eng/query/validate";

const MERCHANT_ID = process.env.PAYFAST_MERCHANT_ID ?? "10000100";
const MERCHANT_KEY = process.env.PAYFAST_MERCHANT_KEY ?? "46f0cd694581a";
const PASSPHRASE = process.env.PAYFAST_PASSPHRASE ?? "";

export interface PayfastPaymentInput {
  amount: number;
  itemName: string;
  itemDescription?: string;
  /** Our reference, echoed back in the ITN as m_payment_id. */
  paymentId: string;
  /** Where PayFast sends the buyer after success/cancel. */
  returnUrl: string;
  cancelUrl: string;
  notifyUrl: string;
  email?: string;
  nameFirst?: string;
  /** Arbitrary key/value pairs echoed back as custom_str1..5. */
  custom?: Record<string, string>;
}

/**
 * Build the signature for a set of PayFast fields. PayFast urlencodes values
 * (spaces as "+"), joins them in insertion order and appends the passphrase.
 */
export function signPayfast(fields: Record<string, string>): string {
  const pairs = Object.entries(fields)
    .filter(([, v]) => v !== "" && v !== undefined && v !== null)
    .map(
      ([k, v]) =>
        `${k}=${encodeURIComponent(v.trim()).replace(/%20/g, "+")}`,
    );

  let data = pairs.join("&");
  if (PASSPHRASE) {
    data += `&passphrase=${encodeURIComponent(PASSPHRASE.trim()).replace(/%20/g, "+")}`;
  }
  return crypto.createHash("md5").update(data).digest("hex");
}

/** Build the full set of signed fields to POST to the PayFast process page. */
export function buildPaymentFields(
  input: PayfastPaymentInput,
): Record<string, string> {
  const fields: Record<string, string> = {
    merchant_id: MERCHANT_ID,
    merchant_key: MERCHANT_KEY,
    return_url: input.returnUrl,
    cancel_url: input.cancelUrl,
    notify_url: input.notifyUrl,
    m_payment_id: input.paymentId,
    amount: input.amount.toFixed(2),
    item_name: input.itemName,
  };

  if (input.itemDescription) fields.item_description = input.itemDescription;
  if (input.email) fields.email_address = input.email;
  if (input.nameFirst) fields.name_first = input.nameFirst;

  let i = 1;
  for (const [, value] of Object.entries(input.custom ?? {})) {
    if (i > 5) break;
    fields[`custom_str${i}`] = value;
    i += 1;
  }

  fields.signature = signPayfast(fields);
  return fields;
}

/**
 * Verify an ITN payload received on our notify webhook.
 * 1. Recompute the signature and compare.
 * 2. Confirm the source with PayFast's validate endpoint.
 */
export async function verifyItn(
  payload: Record<string, string>,
): Promise<boolean> {
  const { signature, ...rest } = payload;
  const expected = signPayfast(rest);
  if (!signature || signature !== expected) return false;

  try {
    const body = new URLSearchParams(payload).toString();
    const res = await fetch(PAYFAST_VALIDATE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const text = (await res.text()).trim();
    return text === "VALID";
  } catch {
    // In sandbox the validate endpoint can be unreachable; the signature check
    // above is still enforced, so fall back to that.
    return SANDBOX;
  }
}

export const payfastConfig = {
  sandbox: SANDBOX,
  merchantId: MERCHANT_ID,
  subscriptionPriceZar: Number(process.env.SUBSCRIPTION_PRICE_ZAR ?? "49.00"),
};
