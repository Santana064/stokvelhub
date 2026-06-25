import { ButtonLink, Card } from "@/components/ui";
import { SiteHeader, SiteFooter } from "@/components/marketing";

const features = [
  {
    title: "Transparent ledger",
    body: "Every member sees who has paid and who still owes. No more arguments, no more lost paper books.",
    icon: "📒",
  },
  {
    title: "Track contributions",
    body: "Log cash payments or let members pay online. StokvelHub keeps a running balance for everyone, every month.",
    icon: "💰",
  },
  {
    title: "Manage payouts",
    body: "Schedule rotational or pooled payouts and mark them as paid. Everyone gets notified automatically.",
    icon: "🤝",
  },
  {
    title: "WhatsApp & email reminders",
    body: "Members get a friendly nudge when contributions are due — straight to the apps they already use.",
    icon: "🔔",
  },
  {
    title: "Built for mobile data",
    body: "Fast and light on any Android phone, even on a slow connection or limited data.",
    icon: "📱",
  },
  {
    title: "Your records, exported",
    body: "Download a clean CSV of all contributions — perfect for record keeping or applying for credit.",
    icon: "📤",
  },
];

const steps = [
  {
    n: 1,
    title: "Create your stokvel",
    body: "Set your monthly amount, payout style and you’re ready in under a minute.",
  },
  {
    n: 2,
    title: "Invite your members",
    body: "Share your unique join code. Members sign up and request to join — you approve them.",
  },
  {
    n: 3,
    title: "Track everything",
    body: "Record contributions, schedule payouts, and let the transparent ledger keep the peace.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-to-b from-brand-50 to-white">
          <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
            <div className="grid items-center gap-10 md:grid-cols-2">
              <div>
                <span className="inline-block rounded-full bg-brand-100 px-3 py-1 text-sm font-semibold text-brand-700">
                  Built for South African stokvels
                </span>
                <h1 className="mt-4 text-4xl font-extrabold leading-tight text-gray-900 md:text-5xl">
                  Run your stokvel without the stress.
                </h1>
                <p className="mt-4 text-lg text-gray-600">
                  Track contributions, manage payouts and keep every member in
                  the loop — all in one simple app. No more lost paper books or
                  &ldquo;who paid this month?&rdquo; arguments.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <ButtonLink href="/register" size="lg">
                    Start your stokvel free
                  </ButtonLink>
                  <ButtonLink href="/#how" variant="secondary" size="lg">
                    See how it works
                  </ButtonLink>
                </div>
                <p className="mt-3 text-sm text-gray-500">
                  Free for groups up to 5 members. No card needed to start.
                </p>
              </div>

              <Card className="border-brand-100 bg-white/80">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <span className="font-semibold text-gray-900">
                    Ubuntu Savings Club
                  </span>
                  <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-800">
                    On track
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 py-4">
                  <div className="rounded-xl bg-brand-50 p-3">
                    <p className="text-xs text-gray-500">Collected</p>
                    <p className="text-xl font-bold text-gray-900">R 6 000</p>
                  </div>
                  <div className="rounded-xl bg-gold-400/10 p-3">
                    <p className="text-xs text-gray-500">Next payout</p>
                    <p className="text-xl font-bold text-gray-900">R 1 500</p>
                  </div>
                </div>
                <div className="space-y-2">
                  {[
                    ["Thandi N.", true],
                    ["Sipho D.", true],
                    ["Naledi K.", false],
                  ].map(([name, paid]) => (
                    <div
                      key={name as string}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-gray-700">{name as string}</span>
                      <span
                        className={
                          paid
                            ? "font-semibold text-brand-600"
                            : "font-semibold text-amber-600"
                        }
                      >
                        {paid ? "Paid" : "Owing"}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              Everything your group needs
            </h2>
            <p className="mt-3 text-gray-600">
              Replace the notebook, the calculator and the group-chat
              spreadsheet with one tool everyone trusts.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <Card key={f.title}>
                <div className="text-2xl">{f.icon}</div>
                <h3 className="mt-3 font-semibold text-gray-900">{f.title}</h3>
                <p className="mt-1.5 text-sm text-gray-600">{f.body}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="bg-brand-900 py-16 text-white">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-3xl font-bold">How it works</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {steps.map((s) => (
                <div key={s.n} className="rounded-2xl bg-brand-800/60 p-6">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-400 text-lg font-bold text-brand-900">
                    {s.n}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm text-brand-100">{s.body}</p>
                </div>
              ))}
            </div>
            <div className="mt-10 text-center">
              <ButtonLink href="/register" variant="gold" size="lg">
                Create your stokvel now
              </ButtonLink>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-4xl px-4 py-16 text-center">
          <h2 className="text-3xl font-bold text-gray-900">
            Trusted savings, made simple.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-gray-600">
            Join the stokvels already keeping their money matters clear and
            fair with StokvelHub.
          </p>
          <div className="mt-8">
            <ButtonLink href="/register" size="lg">
              Get started — it&apos;s free
            </ButtonLink>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
