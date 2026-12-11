"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Copy, ExternalLink, Plus, Settings, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  calculateCompletionPercent,
  copyTextSafely,
  formatShortDate,
  formatUsd,
} from "@/lib/utils";
import type { Project, UserProfile } from "@/types/project";
import { AccountPlanCard } from "./account-plan-card";
import { CreateProjectModal } from "./create-project-modal";
import { GitHubSyncPanel } from "./github-sync-panel";
import { MilestoneManager } from "./milestone-manager";
import { ProjectSidebar } from "./project-sidebar";
import { ScopeGuardPanel } from "./scope-guard-panel";

interface DashboardShellProps {
  initialProjects: Project[];
  profile?: UserProfile | null;
}

export function DashboardShell({
  initialProjects,
  profile = null,
}: DashboardShellProps) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [activeSlug, setActiveSlug] = useState<string | null>(
    initialProjects[0]?.slug ?? null
  );
  const [createOpen, setCreateOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const activeProject = projects.find((p) => p.slug === activeSlug) ?? projects[0] ?? null;

  function showToast(message: string) {
    setToast(message);
    setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 3000);
  }

  function replaceProject(updated: Project, message?: string) {
    setProjects((prev) => prev.map((p) => (p.slug === updated.slug ? updated : p)));
    if (message) showToast(message);
  }

  function handleCreated(created: Project) {
    setProjects((prev) => [created, ...prev]);
    setActiveSlug(created.slug);
    showToast(`Portal "${created.name}" created!`);
  }

  async function handleDeleteProject(slug: string) {
    const res = await fetch(`/api/projects/${slug}`, { method: "DELETE" });
    if (res.ok) {
      const remaining = projects.filter((p) => p.slug !== slug);
      setProjects(remaining);
      setActiveSlug(remaining[0]?.slug ?? null);
      setSettingsOpen(false);
      showToast("Client portal deleted.");
    }
  }

  async function copyPortalUrl(slug: string) {
    const url = `${window.location.origin}/p/${slug}`;
    const ok = await copyTextSafely(url);
    setCopied(true);
    showToast(ok ? `Copied portal link: ${url}` : `Portal URL: ${url}`);
    setTimeout(() => setCopied(false), 1800);
  }

  const completionPct = activeProject
    ? calculateCompletionPercent(activeProject.milestones.map((m) => m.status))
    : 0;

  const approvedExtraUsd = activeProject
    ? activeProject.scopeRequests
        .filter((r) => r.status === "approved")
        .reduce((sum, r) => sum + (r.estimatedCostUsd ?? 0), 0)
    : 0;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row">
      <div className="w-full shrink-0 lg:w-72">
        <ProjectSidebar
          projects={projects}
          activeSlug={activeProject?.slug ?? null}
          onSelect={(slug) => {
            setActiveSlug(slug);
            setSettingsOpen(false);
          }}
          onOpenCreate={() => setCreateOpen(true)}
        />
        <AccountPlanCard profile={profile} />
      </div>

      <main className="min-w-0 flex-1 space-y-6">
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

        {!activeProject ? (
          <Card className="p-10 text-center">
            <h2 className="text-lg font-semibold text-zinc-950">No portals yet</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Create your first client portal to start translating GitHub commits.
            </p>
            <Button className="mt-5" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              Create Client Portal
            </Button>
          </Card>
        ) : (
          <>
            <Card className="p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium text-indigo-600">
                    {activeProject.clientName} • Built by {activeProject.agencyName}
                  </p>
                  <h1 className="mt-0.5 text-xl font-bold tracking-tight text-zinc-950">
                    {activeProject.name}
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSettingsOpen((prev) => !prev)}
                  >
                    <Settings className="h-3.5 w-3.5" />
                    Settings
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void copyPortalUrl(activeProject.slug)}
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Link Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Client Link
                      </>
                    )}
                  </Button>
                  <Link
                    href={`/p/${activeProject.slug}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800 transition-colors"
                  >
                    Preview Client Portal
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {settingsOpen && (
                <ProjectSettingsBar
                  project={activeProject}
                  onUpdated={replaceProject}
                  onDelete={() => void handleDeleteProject(activeProject.slug)}
                />
              )}

              <div className="mt-5 grid gap-3 sm:grid-cols-4">
                <StatTile label="Completion" value={`${completionPct}%`} />
                <StatTile
                  label="Base SOW Budget"
                  value={formatUsd(activeProject.baseBudgetUsd)}
                />
                <StatTile
                  label="Extra Scope Won"
                  value={`+${formatUsd(approvedExtraUsd)}`}
                  accent="emerald"
                />
                <StatTile
                  label="Target Launch"
                  value={formatShortDate(activeProject.targetLaunchDate)}
                />
              </div>
            </Card>

            <GitHubSyncPanel project={activeProject} onUpdated={replaceProject} />
            <ScopeGuardPanel project={activeProject} onUpdated={replaceProject} />
            <MilestoneManager project={activeProject} onUpdated={replaceProject} />
          </>
        )}
      </main>

      <CreateProjectModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleCreated}
      />
    </div>
  );
}

function ProjectSettingsBar({
  project,
  onUpdated,
  onDelete,
}: {
  project: Project;
  onUpdated: (project: Project, message?: string) => void;
  onDelete: () => void;
}) {
  const [repoUrl, setRepoUrl] = useState(project.repoUrl);
  const [accessPin, setAccessPin] = useState(project.accessPin ?? "");
  const [showBranding, setShowBranding] = useState(project.showBranding);
  const [saving, setSaving] = useState(false);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/projects/${project.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl, accessPin, showBranding }),
      });
      if (res.ok) {
        const data = await res.json();
        onUpdated(data.project as Project, "Portal settings saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={saveSettings}
      className="mt-4 space-y-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="text-xs font-medium text-zinc-700">GitHub Repository</label>
          <input
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            className="mt-1 h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 font-mono text-xs outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-zinc-700">
            Client Access PIN (leave blank for open link)
          </label>
          <input
            value={accessPin}
            onChange={(e) => setAccessPin(e.target.value)}
            placeholder="e.g. 2026"
            className="mt-1 h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-xs outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
          <input
            type="checkbox"
            checked={showBranding}
            onChange={(e) => setShowBranding(e.target.checked)}
            className="rounded border-zinc-300"
          />
          Show &ldquo;Powered by ShipBrief&rdquo; badge on client portal
        </label>

        <div className="flex items-center gap-2">
          <Button variant="danger" size="sm" onClick={onDelete}>
            <Trash2 className="h-3.5 w-3.5" />
            Delete Portal
          </Button>
          <Button type="submit" size="sm" disabled={saving}>
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function StatTile({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: "emerald";
}) {
  return (
    <div className="rounded-xl border border-zinc-100 bg-zinc-50/80 p-3">
      <p className="text-[11px] font-medium text-zinc-500">{label}</p>
      <p
        className={
          accent === "emerald"
            ? "mt-1 text-base font-bold text-emerald-700"
            : "mt-1 text-base font-bold text-zinc-950"
        }
      >
        {value}
      </p>
    </div>
  );
}
