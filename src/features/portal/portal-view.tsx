"use client";

import Link from "next/link";
import { useState } from "react";
import { GitBranch, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Project } from "@/types/project";
import { MilestoneTimeline } from "./milestone-timeline";
import { PortalHeader } from "./portal-header";
import { ScopeRequestSection } from "./scope-request-section";
import { UpdateFeed } from "./update-feed";

interface PortalViewProps {
  initialProject: Project;
}

export function PortalView({ initialProject }: PortalViewProps) {
  const [project, setProject] = useState<Project>(initialProject);
  const [pinInput, setPinInput] = useState("");
  const [unlocked, setUnlocked] = useState(!initialProject.accessPin);
  const [pinError, setPinError] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function handleUpdated(updated: Project, message?: string) {
    setProject(updated);
    if (message) {
      setToast(message);
      setTimeout(() => {
        setToast((curr) => (curr === message ? null : curr));
      }, 3000);
    }
  }

  if (!unlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-4">
        <Card className="w-full max-w-sm p-6 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-lg font-semibold text-zinc-950">{project.name}</h1>
          <p className="mt-1 text-xs text-zinc-500">
            Enter the access PIN shared by {project.agencyName} to view this client portal.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pinInput.trim() === project.accessPin) {
                setUnlocked(true);
                setPinError(false);
              } else {
                setPinError(true);
              }
            }}
            className="mt-5 space-y-3"
          >
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter PIN"
              className="h-10 w-full rounded-lg border border-zinc-200 px-3 text-center text-sm tracking-widest outline-none focus:border-indigo-500"
            />
            {pinError && <p className="text-xs text-rose-600">Incorrect PIN. Try again.</p>}
            <Button type="submit" className="w-full">
              Unlock Portal
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="border-b border-zinc-200/80 bg-white">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4 sm:px-6">
          <span className="text-sm font-semibold text-zinc-900">
            {project.agencyName} <span className="text-zinc-300">/</span>{" "}
            <span className="font-normal text-zinc-500">{project.clientName}</span>
          </span>
          <Link
            href="/dashboard"
            className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            Developer Dashboard →
          </Link>
        </div>
      </div>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        {toast && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900 shadow-2xs">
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

        <PortalHeader project={project} />
        <UpdateFeed updates={project.updates} />
        <MilestoneTimeline project={project} onUpdated={handleUpdated} />
        <ScopeRequestSection project={project} onUpdated={handleUpdated} />

        {project.showBranding && (
          <footer className="pt-4 pb-8 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-600 shadow-2xs hover:border-indigo-300 hover:text-indigo-700 transition-colors"
            >
              <GitBranch className="h-3.5 w-3.5 text-indigo-600" />
              Powered by <strong className="text-zinc-900">ShipBrief</strong> — Build your
              own client portal free
            </Link>
          </footer>
        )}
      </main>
    </div>
  );
}
