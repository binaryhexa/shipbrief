import { Check, Crown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buildPolarCheckoutUrl } from "@/lib/billing/polar";
import type { UserProfile } from "@/types/project";

interface BillingOverviewCardProps {
  profile: UserProfile;
}

const PLAN_DETAILS = {
  starter: {
    label: "Starter (Free)",
    limit: "Up to 1 active client portal",
    perks: [
      "Public GitHub repo sync",
      "Milestone sign-offs & Scope-Creep Guard",
      "Full Account & Profile Settings",
    ],
  },
  pro: {
    label: "Pro Freelancer ($19/mo)",
    limit: "Unlimited active client portals",
    perks: [
      "Unlimited client portals",
      "White-label portals (remove ShipBrief badge)",
      "PIN-protected portals & AI summaries",
    ],
  },
  lifetime: {
    label: "Founding Lifetime ($49 one-time)",
    limit: "Unlimited active client portals forever",
    perks: [
      "All Pro features permanently unlocked",
      "Zero monthly subscription fees",
      "Early supporter roadmap priority",
    ],
  },
};

export function BillingOverviewCard({ profile }: BillingOverviewCardProps) {
  const details = PLAN_DETAILS[profile.plan];
  const isPaid = profile.plan !== "starter";
  const proUrl = buildPolarCheckoutUrl(
    process.env.NEXT_PUBLIC_POLAR_PRO_CHECKOUT_URL,
    profile.email,
    profile.id
  );
  const lifetimeUrl = buildPolarCheckoutUrl(
    process.env.NEXT_PUBLIC_POLAR_LIFETIME_CHECKOUT_URL,
    profile.email,
    profile.id
  );

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-zinc-950">
            Subscription &amp; Plan
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">{details.limit}</p>
        </div>
        <Badge tone={isPaid ? "emerald" : "indigo"}>{details.label}</Badge>
      </div>

      <ul className="mt-5 space-y-2 text-sm text-zinc-700">
        {details.perks.map((perk) => (
          <li key={perk} className="flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-600" />
            <span>{perk}</span>
          </li>
        ))}
      </ul>

      {!isPaid && (
        <div className="mt-6 flex flex-wrap gap-3 border-t border-zinc-100 pt-5">
          {proUrl && (
            <a
              href={proUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
            >
              <Crown className="h-4 w-4" />
              Upgrade to Pro ($19/mo)
            </a>
          )}
          {lifetimeUrl && (
            <a
              href={lifetimeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-900 hover:bg-zinc-50 transition-colors"
            >
              Claim Founding Lifetime ($49)
            </a>
          )}
        </div>
      )}
    </Card>
  );
}
