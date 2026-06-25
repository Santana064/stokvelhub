import type { Metadata } from "next";
import { ButtonLink, Card } from "@/components/ui";
import { SiteHeader, SiteFooter } from "@/components/marketing";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple, affordable pricing for South African stokvels. Free to start, R49/month for unlimited members.",
};

const price = process.env.SUBSCRIPTION_PRICE_ZAR ?? "49.00";

const tiers = [
  {
    name: "Free",
    price: "R0",
    period: "forever",
    highlight: false,
    cta: "Start free",
    features: [
      "Up to 5 members",
      "Contribution tracking",
      "Transparent ledger",
      "Cash payment logging",
      "Email reminders",
    ],
  },
  {
    name: "Standard",
    price: `R${Number(price).toFixed(0)}`,
    period: "per group / month",
    highlight: true,
    cta: "Upgrade your group",
    features: [
      "Unlimited members",
      "Online contributions (PayFast)",
      "Payout scheduling",
      "WhatsApp + email reminders",
      "CSV exports",
      "Priority support",
    ],
  },
];

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 py-16">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-4xl font-extrabold text-gray-900">
              Pricing that fits your stokvel
            </h1>
            <p className="mt-3 text-gray-600">
              Start completely free. Upgrade only when your group grows past 5
              members. One simple price per group — not per person.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {tiers.map((t) => (
              <Card
                key={t.name}
                className={
                  t.highlight
                    ? "border-2 border-brand-500 shadow-md"
                    : undefined
                }
              >
                {t.highlight && (
                  <span className="inline-block rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
                    Most popular
                  </span>
                )}
                <h2 className="mt-2 text-xl font-bold text-gray-900">{t.name}</h2>
                <p className="mt-2">
                  <span className="text-4xl font-extrabold text-gray-900">
                    {t.price}
                  </span>{" "}
                  <span className="text-sm text-gray-500">{t.period}</span>
                </p>
                <ul className="mt-6 space-y-2 text-sm text-gray-700">
                  {t.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="text-brand-600">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <ButtonLink
                  href="/register"
                  variant={t.highlight ? "primary" : "secondary"}
                  className="mt-6 w-full"
                >
                  {t.cta}
                </ButtonLink>
              </Card>
            ))}
          </div>

          <p className="mt-8 text-center text-sm text-gray-500">
            Payments are processed securely by PayFast. Prices in South African
            Rand (ZAR), VAT inclusive where applicable.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
