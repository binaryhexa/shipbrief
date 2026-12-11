import { Suspense } from "react";
import Link from "next/link";
import { AuthForm } from "@/features/auth/auth-form";

interface LoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath =
    params.next && params.next.startsWith("/") ? params.next : "/dashboard";
  return <AuthForm nextPath={nextPath} />;
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 py-12">
      <Suspense fallback={<div className="text-sm text-zinc-500">Loading...</div>}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
      <Link
        href="/"
        className="mt-6 text-xs font-medium text-zinc-500 hover:text-zinc-900"
      >
        ← Back to ShipBrief Home
      </Link>
    </div>
  );
}
