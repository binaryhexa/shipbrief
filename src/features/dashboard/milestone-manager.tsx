"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatShortDate } from "@/lib/utils";
import type { MilestoneStatus, Project } from "@/types/project";

interface MilestoneManagerProps {
  project: Project;
  onUpdated: (project: Project, message?: string) => void;
}

const STATUS_OPTIONS: Array<{ value: MilestoneStatus; label: string }> = [
  { value: "planned", label: "Planned" },
  { value: "in_progress", label: "In Progress" },
  { value: "ready_for_review", label: "Ready for Client Review" },
  { value: "approved", label: "Approved" },
];

export function MilestoneManager({ project, onUpdated }: MilestoneManagerProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState(project.targetLaunchDate);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleStatusChange(milestoneId: string, status: MilestoneStatus) {
    setBusyId(milestoneId);
    try {
      const res = await fetch(`/api/projects/${project.slug}/milestones`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ milestoneId, status }),
      });
      if (res.ok) {
        const data = await res.json();
        onUpdated(data.project as Project, "Milestone status updated.");
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteMilestone(milestoneId: string) {
    setBusyId(milestoneId);
    try {
      const res = await fetch(`/api/projects/${project.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deleteMilestoneId: milestoneId }),
      });
      if (res.ok) {
        const data = await res.json();
        onUpdated(data.project as Project, "Milestone removed.");
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleAddMilestone(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setFormError("Please enter a milestone title first.");
      return;
    }
    setFormError(null);
    setAdding(true);
    try {
      const res = await fetch(`/api/projects/${project.slug}/milestones`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || "Agreed deliverable in Statement of Work.",
          dueDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Could not add milestone.");
        return;
      }
      onUpdated(data.project as Project, `Milestone "${title.trim()}" added.`);
      setTitle("");
      setDescription("");
    } finally {
      setAdding(false);
    }
  }

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-950">SOW Milestones</h3>
          <p className="text-xs text-zinc-500">
            Mark a milestone &ldquo;Ready for Client Review&rdquo; to enable 1-click sign-off.
          </p>
        </div>
        <Badge tone="neutral">{project.milestones.length} total</Badge>
      </div>

      <div className="space-y-2.5">
        {project.milestones.map((ms) => (
          <div
            key={ms.id}
            className="flex flex-col gap-3 rounded-xl border border-zinc-100 bg-zinc-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-zinc-950">{ms.title}</p>
                {ms.status === "approved" && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                )}
              </div>
              <p className="mt-0.5 text-xs text-zinc-500">{ms.description}</p>
              <p className="mt-1 text-[11px] text-zinc-400">
                Due {formatShortDate(ms.dueDate)}
                {ms.approvedAt ? ` • Approved by ${ms.approvedBy}` : ""}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <select
                value={ms.status}
                disabled={busyId === ms.id}
                onChange={(e) =>
                  void handleStatusChange(ms.id, e.target.value as MilestoneStatus)
                }
                className="h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-800 outline-none focus:border-indigo-500 cursor-pointer"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                title="Delete milestone"
                disabled={busyId === ms.id}
                onClick={() => void handleDeleteMilestone(ms.id)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleAddMilestone}
        className="mt-4 grid gap-2 border-t border-zinc-100 pt-4 sm:grid-cols-12"
      >
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (formError) setFormError(null);
          }}
          placeholder="New milestone title..."
          className="h-9 rounded-lg border border-zinc-200 px-3 text-xs outline-none focus:border-indigo-500 sm:col-span-4"
        />
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short client-facing summary"
          className="h-9 rounded-lg border border-zinc-200 px-3 text-xs outline-none focus:border-indigo-500 sm:col-span-4"
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="h-9 rounded-lg border border-zinc-200 px-2 text-xs outline-none focus:border-indigo-500 sm:col-span-2"
        />
        <Button type="submit" size="sm" disabled={adding} className="sm:col-span-2">
          {adding ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
          Add
        </Button>
        {formError && <p className="text-xs text-rose-600 sm:col-span-12">{formError}</p>}
      </form>
    </Card>
  );
}
