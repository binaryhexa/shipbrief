"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { KeyRound, Loader2, LogOut, Mail, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { UserProfile } from "@/types/project";

interface SecuritySettingsCardProps {
  profile: UserProfile;
  onNotify: (message: string) => void;
}

export function SecuritySettingsCard({
  profile,
  onNotify,
}: SecuritySettingsCardProps) {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  const [newEmail, setNewEmail] = useState(profile.email);
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  const [globalSignOutLoading, setGlobalSignOutLoading] = useState(false);

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwError(null);

    if (newPassword.length < 6) {
      setPwError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError("Passwords do not match.");
      return;
    }

    setPwLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setPwError(error.message);
        return;
      }
      setNewPassword("");
      setConfirmPassword("");
      onNotify("Password updated successfully!");
    } catch (err) {
      setPwError(err instanceof Error ? err.message : "Could not update password.");
    } finally {
      setPwLoading(false);
    }
  }

  async function handleChangeEmail(e: React.FormEvent) {
    e.preventDefault();
    setEmailError(null);
    const trimmed = newEmail.trim();
    if (!trimmed || trimmed === profile.email) {
      setEmailError("Enter a different email address.");
      return;
    }

    setEmailLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.updateUser(
        { email: trimmed },
        { emailRedirectTo: `${window.location.origin}/auth/callback?next=/settings` }
      );
      if (error) {
        setEmailError(error.message);
        return;
      }
      onNotify(
        "Confirmation link sent! Check your inbox to confirm your new email address."
      );
    } catch (err) {
      setEmailError(err instanceof Error ? err.message : "Could not update email.");
    } finally {
      setEmailLoading(false);
    }
  }

  async function handleSignOutAllDevices() {
    setGlobalSignOutLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut({ scope: "global" });
      router.push("/login");
      router.refresh();
    } finally {
      setGlobalSignOutLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-indigo-600" />
          <h2 className="text-base font-semibold text-zinc-950">
            Connected Sign-In Methods
          </h2>
        </div>
        <p className="mt-1 text-xs text-zinc-500">
          Your active authentication providers on this account.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {profile.providers.map((provider) => (
            <Badge key={provider} tone="emerald">
              Connected: {provider}
            </Badge>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-indigo-600" />
          <h2 className="text-base font-semibold text-zinc-950">
            Change / Set Password
          </h2>
        </div>
        <p className="mt-1 text-xs text-zinc-500">
          Update your password anytime. If you signed in with GitHub, setting a password
          also lets you sign in with email &amp; password.
        </p>

        <form onSubmit={handleChangePassword} className="mt-4 space-y-3.5">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-zinc-700">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="mt-1 h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-700">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className="mt-1 h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {pwError && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {pwError}
            </p>
          )}

          <div className="flex justify-end">
            <Button type="submit" disabled={pwLoading}>
              {pwLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              Update Password
            </Button>
          </div>
        </form>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-indigo-600" />
          <h2 className="text-base font-semibold text-zinc-950">Email Address</h2>
        </div>
        <p className="mt-1 text-xs text-zinc-500">
          Changing your email requires clicking the confirmation link sent to your inbox.
        </p>

        <form
          onSubmit={handleChangeEmail}
          className="mt-4 flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="email"
            required
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="h-10 flex-1 rounded-lg border border-zinc-200 px-3 text-sm outline-none focus:border-indigo-500"
          />
          <Button type="submit" variant="outline" disabled={emailLoading}>
            {emailLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            Update Email
          </Button>
        </form>
        {emailError && <p className="mt-2 text-xs text-rose-600">{emailError}</p>}
      </Card>

      <Card className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-zinc-950">Active Sessions</h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Log out from every browser and device currently signed into your account.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={globalSignOutLoading}
          onClick={() => void handleSignOutAllDevices()}
        >
          {globalSignOutLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <LogOut className="h-3.5 w-3.5" />
          )}
          Sign Out Everywhere
        </Button>
      </Card>
    </div>
  );
}
