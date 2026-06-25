import Link from "next/link";
import { ButtonLink } from "@/components/ui";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2 font-bold ${className ?? ""}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
        S
      </span>
      <span className="text-lg text-gray-900">
        Stokvel<span className="text-brand-600">Hub</span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Logo />
        <nav className="hidden items-center gap-6 text-sm font-medium text-gray-600 md:flex">
          <Link href="/#features" className="hover:text-brand-700">
            Features
          </Link>
          <Link href="/#how" className="hover:text-brand-700">
            How it works
          </Link>
          <Link href="/pricing" className="hover:text-brand-700">
            Pricing
          </Link>
          <Link href="/about" className="hover:text-brand-700">
            About
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <ButtonLink href="/login" variant="ghost" size="sm">
            Log in
          </ButtonLink>
          <ButtonLink href="/register" size="sm">
            Get started
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-gray-100 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-gray-500 md:flex-row md:items-center md:justify-between">
        <Logo />
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/pricing" className="hover:text-brand-700">
            Pricing
          </Link>
          <Link href="/about" className="hover:text-brand-700">
            About
          </Link>
          <Link href="/login" className="hover:text-brand-700">
            Log in
          </Link>
          <Link href="/register" className="hover:text-brand-700">
            Sign up
          </Link>
        </div>
        <p>© {new Date().getFullYear()} StokvelHub. Made in South Africa.</p>
      </div>
    </footer>
  );
}
