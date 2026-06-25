import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui";
import { SiteHeader, SiteFooter } from "@/components/marketing";

export const metadata: Metadata = {
  title: "About",
  description:
    "StokvelHub is on a mission to bring trust and transparency to South Africa's stokvels.",
};

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-3xl px-4 py-16">
          <h1 className="text-4xl font-extrabold text-gray-900">
            Trust, built for stokvels
          </h1>
          <div className="prose mt-6 max-w-none text-gray-600">
            <p>
              More than 11 million South Africans belong to a stokvel, pooling
              over R50 billion every year. Yet most of that money is still
              tracked in paper books, WhatsApp messages and people&apos;s
              memory. When records go missing, trust breaks down — and so do
              communities.
            </p>
            <p className="mt-4">
              StokvelHub exists to fix that. We give every stokvel a simple,
              transparent place to track contributions and payouts, so every
              member can see exactly where the money is. No accounting degree
              required, no expensive software, and light enough to run on any
              phone.
            </p>
            <p className="mt-4">
              We&apos;re proudly South African and built mobile-first, because we
              know how our people actually use the internet: on the go, on data,
              on Android.
            </p>
          </div>
          <div className="mt-8">
            <ButtonLink href="/register" size="lg">
              Join StokvelHub
            </ButtonLink>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
