"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Crown, LogOut, UserCog } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buildPolarCheckoutUrl } from "@/lib/billing/polar";
import type { UserProfile } from "@/types/project";

interface AccountPlanCardProps {
  profile: UserProfile | null;
}

function getInitials(profile: UserProfile): string {
  const source = profile.fullName || profile.agencyName || profile.email || "SB";
  return source
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function AccountPlanCard({ profile }: AccountPlanCardProps) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  if (!profile) return null;

  const isPaid = profile.plan === "pro" || profile.plan === "lifetime";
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

  async function handleSignOut() {
    setSigningOut(true);
    await fetch("/api/auth/signout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="mt-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-indigo-50 text-xs font-bold text-indigo-700">
            {profile.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatarUrl}
                alt={profile.fullName || profile.agencyName}
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{getInitials(profile)}</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-zinc-900">
              {profile.fullName || profile.agencyName}
            </p>
            <p className="truncate text-[11px] text-zinc-500">{profile.email}</p>
          </div>
        </div>
        <Badge tone={isPaid ? "emerald" : "neutral"} className="shrink-0">
          {profile.plan === "lifetime"
            ? "Lifetime"
            : profile.plan === "pro"
              ? "Pro"
              : "Starter"}
        </Badge>
      </div>

      {!isPaid && (
        <div className="mt-3 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3">
          <p className="text-[11px] font-medium text-indigo-950">
            Starter plan includes 1 active portal.
          </p>
          <div className="mt-2 flex flex-col gap-1.5">
            {proUrl ? (
              <a
                href={proUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-medium text-white hover:bg-indigo-700"
              >
                <Crown className="h-3.5 w-3.5" />
                Upgrade Pro ($19/mo)
              </a>
            ) : (
              <Link
                href="/#pricing"
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-medium text-white hover:bg-indigo-700"
              >
                <Crown className="h-3.5 w-3.5" />
                Upgrade to Pro
              </Link>
            )}
            {lifetimeUrl && (
              <a
                href={lifetimeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center justify-center rounded-lg border border-indigo-200 bg-white px-3 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
              >
                Founding Lifetime ($49)
              </a>
            )}
          </div>
        </div>
      )}

      <div className="mt-3 flex flex-col gap-1 border-t border-zinc-100 pt-2.5">
        <Link
          href="/settings"
          className="inline-flex h-8 items-center gap-2 rounded-lg px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 transition-colors"
        >
          <UserCog className="h-3.5 w-3.5 text-zinc-500" />
          Account Settings
        </Link>

        {profile.id !== "local_dev" && (
          <Button
            variant="ghost"
            size="sm"
            disabled={signingOut}
            onClick={() => void handleSignOut()}
            className="w-full justify-start px-2.5 text-zinc-500"
          >
            <LogOut className="h-3.5 w-3.5" />
            {signingOut ? "Signing out..." : "Sign Out"}
          </Button>
        )}
      </div>
    </div>
  );
}
