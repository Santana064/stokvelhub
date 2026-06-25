import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/marketing";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to your StokvelHub account.",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-50 px-4 py-10">
      <Logo className="mb-6" />
      <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
        <p className="mt-1 text-sm text-gray-500">
          Log in to manage your stokvel.
        </p>
        <Suspense>
          <LoginForm googleEnabled={Boolean(process.env.AUTH_GOOGLE_ID)} />
        </Suspense>
      </div>
      <p className="mt-6 text-sm text-gray-600">
        New here?{" "}
        <Link href="/register" className="font-semibold text-brand-700">
          Create an account
        </Link>
      </p>
    </div>
  );
}
