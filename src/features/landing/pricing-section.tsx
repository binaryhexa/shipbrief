"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, ExternalLink, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface PricingTier {
  id: "starter" | "pro" | "lifetime";
  name: string;
  price: string;
  cadence: string;
  description: string;
  features: string[];
  ctaLabel: string;
  featured?: boolean;
  badgeText?: string;
}

const TIERS: PricingTier[] = [
  {
    id: "starter",
    name: "Starter",
    price: "$0",
    cadence: "forever",
    description: "Perfect for trying ShipBrief on your next client project.",
    features: [
      "1 active client portal",
      "Public GitHub repo sync",
      "Milestone tracking & approvals",
      "Basic Scope-Creep request log",
      "ShipBrief badge in footer",
    ],
    ctaLabel: "Start Free",
  },
  {
    id: "pro",
    name: "Pro Freelancer",
    price: "$19",
    cadence: "/ month",
    description: "For active solo developers and boutique studios.",
    featured: true,
    badgeText: "Most Popular",
    features: [
      "Unlimited client portals",
      "Private GitHub repos + AI summaries",
      "Remove ShipBrief branding",
      "PIN-protected client portals",
      "Unlimited Scope-Creep Change Orders",
      "Priority email support",
    ],
    ctaLabel: "Launch Pro Workspace",
  },
  {
    id: "lifetime",
    name: "Founding Lifetime",
    price: "$49",
    cadence: "one-time",
    badgeText: "First 30 Founders",
    description: "Pay once, own all Pro features forever as an early supporter.",
    features: [
      "Everything in Pro forever",
      "No recurring monthly fees",
      "Custom domain support (soon)",
      "Direct feature roadmap voting",
      "Lifetime updates included",
    ],
    ctaLabel: "Claim Founding Deal",
  },
];

export function PricingSection() {
  const [selectedPaidTier, setSelectedPaidTier] = useState<PricingTier | null>(null);

  function handleSelectTier(tier: PricingTier) {
    if (tier.id === "pro" && process.env.NEXT_PUBLIC_POLAR_PRO_CHECKOUT_URL) {
      window.open(process.env.NEXT_PUBLIC_POLAR_PRO_CHECKOUT_URL, "_blank", "noopener");
      return;
    }
    if (tier.id === "lifetime" && process.env.NEXT_PUBLIC_POLAR_LIFETIME_CHECKOUT_URL) {
      window.open(
        process.env.NEXT_PUBLIC_POLAR_LIFETIME_CHECKOUT_URL,
        "_blank",
        "noopener"
      );
      return;
    }
    setSelectedPaidTier(tier);
  }

  return (
    <section id="pricing" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <Badge tone="indigo" className="mb-3">
          Simple, Transparent Pricing
        </Badge>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
          Pays for itself on the very first prevented scope creep
        </h2>
        <p className="mt-3 text-sm text-zinc-600 sm:text-base">
          Start free today. Upgrade only when you win more clients or want white-label portals.
        </p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {TIERS.map((tier) => (
          <Card
            key={tier.id}
            className={
              tier.featured
                ? "relative flex flex-col border-indigo-600 p-6 ring-2 ring-indigo-600/15"
                : "relative flex flex-col p-6"
            }
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-zinc-950">{tier.name}</h3>
              {tier.badgeText && (
                <Badge tone={tier.featured ? "indigo" : "amber"}>{tier.badgeText}</Badge>
              )}
            </div>

            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="text-4xl font-bold tracking-tight text-zinc-950">
                {tier.price}
              </span>
              <span className="text-sm text-zinc-500">{tier.cadence}</span>
            </div>

            <p className="mt-3 text-sm text-zinc-600">{tier.description}</p>

            <ul className="mt-6 flex-1 space-y-2.5 text-sm text-zinc-700">
              {tier.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            {tier.id === "starter" ? (
              <Link
                href="/dashboard"
                className="mt-8 inline-flex h-11 items-center justify-center rounded-xl border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-900 hover:bg-zinc-50 transition-colors"
              >
                {tier.ctaLabel}
              </Link>
            ) : (
              <Button
                variant={tier.featured ? "primary" : "outline"}
                size="lg"
                onClick={() => handleSelectTier(tier)}
                className="mt-8 w-full"
              >
                {tier.ctaLabel}
              </Button>
            )}
          </Card>
        ))}
      </div>

      {selectedPaidTier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Badge tone="indigo">{selectedPaidTier.name}</Badge>
                <h3 className="mt-2 text-lg font-bold text-zinc-950">
                  {selectedPaidTier.price}{" "}
                  <span className="text-sm font-normal text-zinc-500">
                    {selectedPaidTier.cadence}
                  </span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPaidTier(null)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              Checkout links are ready to connect! Add your Polar.sh or Lemon Squeezy URL to{" "}
              <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-800">
                NEXT_PUBLIC_POLAR_{selectedPaidTier.id === "pro" ? "PRO" : "LIFETIME"}
                _CHECKOUT_URL
              </code>{" "}
              in <code className="font-mono text-xs">.env.local</code> to accept live USD
              payments.
            </p>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => setSelectedPaidTier(null)}>
                Close
              </Button>
              <Link
                href="/dashboard"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
              >
                Try Full Workspace Now
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-4 border-t border-zinc-100 pt-3 text-[11px] text-zinc-400">
              <a
                href="https://polar.sh"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-zinc-700"
              >
                Create free checkout on Polar.sh
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
