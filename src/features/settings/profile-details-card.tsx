"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { UserProfile } from "@/types/project";
import { AvatarUploader } from "./avatar-uploader";

interface ProfileDetailsCardProps {
  profile: UserProfile;
  onUpdated: (profile: UserProfile, message: string) => void;
}

export function ProfileDetailsCard({
  profile,
  onUpdated,
}: ProfileDetailsCardProps) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [agencyName, setAgencyName] = useState(profile.agencyName);
  const [websiteUrl, setWebsiteUrl] = useState(profile.websiteUrl);
  const [bio, setBio] = useState(profile.bio);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          agencyName,
          websiteUrl,
          bio,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not update profile.");
        return;
      }
      onUpdated(data.profile as UserProfile, "Profile details saved!");
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-zinc-950">Public Profile</h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Available for all accounts — customize how your name and studio appear.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="neutral">Role: {profile.role}</Badge>
          <Badge tone={profile.plan === "starter" ? "indigo" : "emerald"}>
            Plan: {profile.plan}
          </Badge>
        </div>
      </div>

      <AvatarUploader
        profile={profile}
        onAvatarChanged={(avatarUrl, msg) =>
          onUpdated({ ...profile, avatarUrl }, msg)
        }
      />

      <form onSubmit={handleSave} className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-zinc-700">Full Name</label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Alex Rivera"
              className="mt-1 h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-700">
              Studio / Brand Name
            </label>
            <input
              required
              value={agencyName}
              onChange={(e) => setAgencyName(e.target.value)}
              placeholder="e.g. Northstar Dev Studio"
              className="mt-1 h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-zinc-700">
            Portfolio / Agency Website (Optional)
          </label>
          <input
            type="url"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder="https://yourstudio.dev"
            className="mt-1 h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-zinc-700">
            Short Bio (Optional)
          </label>
          <textarea
            rows={3}
            maxLength={300}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Full-stack React & Next.js engineer helping startups ship faster."
            className="mt-1 w-full rounded-lg border border-zinc-200 p-3 text-sm outline-none focus:border-indigo-500"
          />
          <p className="mt-1 text-right text-[11px] text-zinc-400">
            {bio.length}/300
          </p>
        </div>

        {error && (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </p>
        )}

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Profile Changes
          </Button>
        </div>
      </form>
    </Card>
  );
}
