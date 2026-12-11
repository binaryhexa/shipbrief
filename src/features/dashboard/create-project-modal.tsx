"use client";

import { useState } from "react";
import { Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Project } from "@/types/project";

interface CreateProjectModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (project: Project) => void;
}

export function CreateProjectModal({
  open,
  onClose,
  onCreated,
}: CreateProjectModalProps) {
  const [name, setName] = useState("");
  const [clientName, setClientName] = useState("");
  const [agencyName, setAgencyName] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [baseBudgetUsd, setBaseBudgetUsd] = useState("6500");
  const [targetLaunchDate, setTargetLaunchDate] = useState("2027-02-01");
  const [accessPin, setAccessPin] = useState("");
  const [milestonesText, setMilestonesText] = useState(
    "UX Wireframes & Setup\nCore App Implementation\nQA & Production Launch"
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const initialMilestones = milestonesText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          clientName,
          agencyName,
          repoUrl,
          baseBudgetUsd: Number(baseBudgetUsd) || 0,
          targetLaunchDate,
          accessPin,
          initialMilestones,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create project");
        return;
      }

      onCreated(data.project as Project);
      setName("");
      setClientName("");
      setRepoUrl("");
      setAccessPin("");
      onClose();
    } catch {
      setError("Network error while creating project");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <div>
            <h2 className="text-base font-semibold text-zinc-950">
              Create Client Portal
            </h2>
            <p className="text-xs text-zinc-500">
              Link a GitHub repo and define your baseline SOW milestones.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-zinc-700">Project Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="SaaS Billing Dashboard"
                className="mt-1 h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-700">Client Name</label>
              <input
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Globex Corp"
                className="mt-1 h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-zinc-700">Your Name / Studio</label>
              <input
                required
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                placeholder="Al Dev Studio"
                className="mt-1 h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-700">GitHub Repo</label>
              <input
                required
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="owner/repo"
                className="mt-1 h-10 w-full rounded-lg border border-zinc-200 px-3 font-mono text-xs outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="text-xs font-medium text-zinc-700">SOW Budget ($)</label>
              <input
                type="number"
                min={0}
                value={baseBudgetUsd}
                onChange={(e) => setBaseBudgetUsd(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-700">Target Launch</label>
              <input
                type="date"
                value={targetLaunchDate}
                onChange={(e) => setTargetLaunchDate(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-700">Portal PIN (Opt.)</label>
              <input
                value={accessPin}
                onChange={(e) => setAccessPin(e.target.value)}
                placeholder="e.g. 2026"
                className="mt-1 h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-700">
              SOW Milestones (one per line)
            </label>
            <textarea
              rows={3}
              value={milestonesText}
              onChange={(e) => setMilestonesText(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-200 p-2.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Portal
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
