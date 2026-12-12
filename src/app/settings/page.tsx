import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Navbar } from "@/components/layout/navbar";
import { SettingsShell } from "@/features/settings/settings-shell";
import { getCurrentUserProfile } from "@/lib/storage/service";
import { isSupabaseConfigured } from "@/lib/supabase/config";

async function SettingsContent() {
  await connection();
  const profile = await getCurrentUserProfile();

  if (isSupabaseConfigured() && !profile) {
    redirect("/login?next=/settings");
  }

  if (!profile) {
    redirect("/login");
  }

  return <SettingsShell initialProfile={profile} />;
}

export default function SettingsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-5xl px-4 py-12 text-sm text-zinc-500 sm:px-6">
            Loading account settings...
          </div>
        }
      >
        <SettingsContent />
      </Suspense>
    </div>
  );
}
