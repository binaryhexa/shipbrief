import { Calendar, DollarSign, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { calculateCompletionPercent, formatShortDate, formatUsd } from "@/lib/utils";
import type { Project } from "@/types/project";

interface PortalHeaderProps {
  project: Project;
}

export function PortalHeader({ project }: PortalHeaderProps) {
  const completionPct = calculateCompletionPercent(
    project.milestones.map((m) => m.status)
  );
  const approvedExtraUsd = project.scopeRequests
    .filter((r) => r.status === "approved")
    .reduce((sum, r) => sum + (r.estimatedCostUsd ?? 0), 0);

  return (
    <Card className="overflow-hidden p-6 sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="indigo">Live Client Portal</Badge>
            <span className="text-xs font-medium text-zinc-500">
              Prepared by {project.agencyName}
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
            {project.name}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Client Workspace for <span className="font-medium text-zinc-800">{project.clientName}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-3 sm:justify-end">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-1.5 text-zinc-500">
              <Calendar className="h-3.5 w-3.5" />
              Target Launch
            </div>
            <p className="mt-1 font-semibold text-zinc-950">
              {formatShortDate(project.targetLaunchDate)}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-1.5 text-zinc-500">
              <DollarSign className="h-3.5 w-3.5" />
              Agreed Budget
            </div>
            <p className="mt-1 font-semibold text-zinc-950">
              {formatUsd(project.baseBudgetUsd)}
              {approvedExtraUsd > 0 && (
                <span className="ml-1 text-emerald-700">
                  (+{formatUsd(approvedExtraUsd)} extras)
                </span>
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 text-zinc-700">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Overall SOW Completion
          </span>
          <span className="font-semibold text-indigo-700">{completionPct}% complete</span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-500"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>
    </Card>
  );
}
