"use client";

import { FolderGit2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { calculateCompletionPercent, cn } from "@/lib/utils";
import type { Project } from "@/types/project";

interface ProjectSidebarProps {
  projects: Project[];
  activeSlug: string | null;
  onSelect: (slug: string) => void;
  onOpenCreate: () => void;
}

export function ProjectSidebar({
  projects,
  activeSlug,
  onSelect,
  onOpenCreate,
}: ProjectSidebarProps) {
  return (
    <aside className="w-full shrink-0 lg:w-72">
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Client Portals ({projects.length})
          </h2>
          <Button size="sm" onClick={onOpenCreate}>
            <Plus className="h-3.5 w-3.5" />
            New
          </Button>
        </div>

        <div className="space-y-1.5">
          {projects.map((project) => {
            const pct = calculateCompletionPercent(project.milestones.map((m) => m.status));
            const isActive = project.slug === activeSlug;
            const pendingScopeCount = project.scopeRequests.filter(
              (r) => r.status === "pending_review"
            ).length;

            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelect(project.slug)}
                className={cn(
                  "w-full rounded-xl border p-3 text-left transition-colors cursor-pointer",
                  isActive
                    ? "border-indigo-200 bg-indigo-50/70"
                    : "border-transparent bg-zinc-50/70 hover:border-zinc-200 hover:bg-zinc-50"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-950">
                      {project.name}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-zinc-500">
                      {project.clientName}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-indigo-700">
                    {pct}%
                  </span>
                </div>

                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/80">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-500">
                  <span className="inline-flex items-center gap-1 truncate font-mono">
                    <FolderGit2 className="h-3 w-3 shrink-0" />
                    <span className="truncate">{project.repoUrl}</span>
                  </span>
                  {pendingScopeCount > 0 && (
                    <span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-800">
                      {pendingScopeCount} scope
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
