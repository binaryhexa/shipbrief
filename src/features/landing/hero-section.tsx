import Link from "next/link";
import { ArrowRight, CheckCircle2, ExternalLink, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-zinc-200/80 bg-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-72 max-w-4xl rounded-full bg-gradient-to-r from-indigo-100/70 via-sky-100/50 to-emerald-100/60 blur-3xl"
      />

      <div className="relative mx-auto max-w-5xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pb-24 sm:pt-24">
        <Badge tone="indigo" className="mb-6">
          <ShieldCheck className="h-3.5 w-3.5" />
          Built for Freelance Developers &amp; Small Software Agencies
        </Badge>

        <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight text-zinc-950 sm:text-6xl sm:leading-[1.08]">
          Turn GitHub commits into{" "}
          <span className="bg-gradient-to-r from-indigo-600 to-sky-600 bg-clip-text text-transparent">
            client-ready portals
          </span>{" "}
          in 10 seconds.
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
          Stop wasting Friday afternoons writing status emails and losing thousands to
          &ldquo;one more quick tweak.&rdquo; ShipBrief translates your technical commits into
          clean client progress updates—and guards your Scope of Work automatically.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
          >
            Create Your First Portal Free
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/p/acme-commerce-revamp"
            className="inline-flex h-12 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-6 text-sm font-semibold text-zinc-800 shadow-2xs hover:bg-zinc-50 transition-colors"
          >
            See Live Client Portal
            <ExternalLink className="h-4 w-4 text-zinc-500" />
          </Link>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-zinc-500">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            No client login required
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            One-click milestone approvals
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Built-in Scope-Creep Guard
          </span>
        </div>
      </div>
    </section>
  );
}
