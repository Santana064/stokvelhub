import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "@/components/providers";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "StokvelHub — Run your stokvel without the stress",
    template: "%s | StokvelHub",
  },
  description:
    "StokvelHub helps South African stokvels track contributions, manage payouts and stay transparent. No more lost paper books or contribution disputes.",
  keywords: [
    "stokvel",
    "stokvel app",
    "savings group",
    "South Africa",
    "stokvel management",
    "grocery stokvel",
    "burial society",
  ],
  authors: [{ name: "StokvelHub" }],
  openGraph: {
    title: "StokvelHub — Run your stokvel without the stress",
    description:
      "Track contributions, manage payouts and keep your stokvel transparent. Built for South Africa.",
    url: appUrl,
    siteName: "StokvelHub",
    locale: "en_ZA",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "StokvelHub",
    description:
      "Track contributions, manage payouts and keep your stokvel transparent.",
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#0a8348",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
