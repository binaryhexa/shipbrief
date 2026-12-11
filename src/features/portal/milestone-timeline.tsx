"use client";

import { useState } from "react";
import { CheckCircle2, Clock, CircleDot, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatShortDate } from "@/lib/utils";
import type { MilestoneStatus, Project } from "@/types/project";

interface MilestoneTimelineProps {
  project: Project;
  onUpdated: (project: Project, message?: string) => void;
}

const statusConfig: Record<
  MilestoneStatus,
  { label: string; tone: "neutral" | "sky" | "amber" | "emerald" }
> = {
  planned: { label: "Planned", tone: "neutral" },
  in_progress: { label: "In Progress", tone: "sky" },
  ready_for_review: { label: "Ready for Your Approval", tone: "amber" },
  approved: { label: "Approved", tone: "emerald" },
};

export function MilestoneTimeline({ project, onUpdated }: MilestoneTimelineProps) {
  const [approvingId, setApprovingId] = useState<string | null>(null);

  async function handleApprove(milestoneId: string) {
    setApprovingId(milestoneId);
    try {
      const res = await fetch(`/api/projects/${project.slug}/milestones`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          milestoneId,
          status: "approved",
          approvedBy: project.clientName,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        onUpdated(data.project as Project, "Milestone approved and signed off!");
      }
    } finally {
      setApprovingId(null);
    }
  }

  return (
    <Card className="p-6">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-zinc-950">
          Agreed Statement of Work (Milestones)
        </h2>
        <p className="mt-0.5 text-xs text-zinc-500">
          Track baseline deliverables and sign off as each phase completes.
        </p>
      </div>

      <ol className="space-y-3">
        {project.milestones.map((ms, index) => {
          const cfg = statusConfig[ms.status];
          return (
            <li
              key={ms.id}
              className="flex flex-col gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">
                  {ms.status === "approved" ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : ms.status === "in_progress" || ms.status === "ready_for_review" ? (
                    <CircleDot className="h-5 w-5 text-indigo-600" />
                  ) : (
                    <Clock className="h-5 w-5 text-zinc-400" />
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono text-zinc-400">0{index + 1}</span>
                    <h3 className="text-sm font-semibold text-zinc-950">{ms.title}</h3>
                    <Badge tone={cfg.tone}>{cfg.label}</Badge>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                    {ms.description}
                  </p>
                  <p className="mt-1.5 text-[11px] text-zinc-400">
                    Target date: {formatShortDate(ms.dueDate)}
                    {ms.approvedAt &&
                      ` • Signed off on ${formatShortDate(ms.approvedAt)} by ${ms.approvedBy}`}
                  </p>
                </div>
              </div>

              {ms.status === "ready_for_review" && (
                <Button
                  size="sm"
                  disabled={approvingId === ms.id}
                  onClick={() => void handleApprove(ms.id)}
                  className="shrink-0"
                >
                  {approvingId === ms.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  Approve Milestone
                </Button>
              )}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
