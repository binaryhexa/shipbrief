"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, ArrowLeft, CreditCard, Shield, User } from "lucide-react";
import { cn } from "@/lib/utils";
import type { UserProfile } from "@/types/project";
import { BillingOverviewCard } from "./billing-overview-card";
import { DangerZoneCard } from "./danger-zone-card";
import { ProfileDetailsCard } from "./profile-details-card";
import { SecuritySettingsCard } from "./security-settings-card";

type SettingsTab = "profile" | "security" | "billing" | "danger";

interface SettingsShellProps {
  initialProfile: UserProfile;
}

const TABS: Array<{ id: SettingsTab; label: string; icon: typeof User }> = [
  { id: "profile", label: "Profile & Avatar", icon: User },
  { id: "security", label: "Security & Password", icon: Shield },
  { id: "billing", label: "Plan & Billing", icon: CreditCard },
  { id: "danger", label: "Danger Zone", icon: AlertTriangle },
];

export function SettingsShell({ initialProfile }: SettingsShellProps) {
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [toast, setToast] = useState<string | null>(null);

  function notify(message: string) {
    setToast(message);
    setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 3500);
  }

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950">
            Account Settings
          </h1>
          <p className="text-xs text-zinc-500">
            Manage your profile, avatar, password, email, subscription, and account data.
          </p>
        </div>
      </div>

      {toast && (
        <div className="mb-6 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-4 text-emerald-700 hover:text-emerald-950 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex flex-col gap-6 md:flex-row">
        <aside className="w-full shrink-0 md:w-56">
          <nav className="flex flex-row gap-1 overflow-x-auto rounded-2xl border border-zinc-200 bg-white p-2 shadow-2xs md:flex-col">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer",
                    isActive
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      tab.id === "danger" && !isActive && "text-rose-500"
                    )}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">
          {activeTab === "profile" && (
            <ProfileDetailsCard
              profile={profile}
              onUpdated={(updated, msg) => {
                setProfile(updated);
                notify(msg);
              }}
            />
          )}
          {activeTab === "security" && (
            <SecuritySettingsCard profile={profile} onNotify={notify} />
          )}
          {activeTab === "billing" && <BillingOverviewCard profile={profile} />}
          {activeTab === "danger" && <DangerZoneCard />}
        </main>
      </div>
    </div>
  );
}
