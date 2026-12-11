import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Navbar } from "@/components/layout/navbar";
import { DashboardShell } from "@/features/dashboard/dashboard-shell";
import { listDashboardProjects } from "@/lib/storage/service";
import { isSupabaseConfigured } from "@/lib/supabase/config";

async function DashboardContent() {
  await connection();
  const { profile, projects } = await listDashboardProjects();

  if (isSupabaseConfigured() && !profile) {
    redirect("/login?next=/dashboard");
  }

  return <DashboardShell initialProjects={projects} profile={profile} />;
}

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-6xl px-4 py-12 text-sm text-zinc-500 sm:px-6">
            Loading client portals...
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
    </div>
  );
}
