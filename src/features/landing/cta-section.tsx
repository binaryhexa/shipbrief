import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function CtaSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
      <div className="rounded-3xl bg-zinc-950 px-6 py-14 text-center text-white sm:px-12">
        <h2 className="mx-auto max-w-2xl text-2xl font-bold tracking-tight sm:text-4xl">
          Send your client a progress portal they&apos;ll actually brag about.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400 sm:text-base">
          Connect a GitHub repository in under a minute and share a live status link today.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-500 px-6 text-sm font-semibold text-white hover:bg-indigo-400 transition-colors"
          >
            Open Developer Dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/p/acme-commerce-revamp"
            className="inline-flex h-11 items-center rounded-xl border border-zinc-700 px-6 text-sm font-semibold text-zinc-200 hover:bg-zinc-900 transition-colors"
          >
            Inspect Sample Portal
          </Link>
        </div>
      </div>
    </section>
  );
}
