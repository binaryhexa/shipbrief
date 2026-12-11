"use client";

import { useState } from "react";
import { GitCommitHorizontal, Loader2, RefreshCw, Sparkles, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatShortDate } from "@/lib/utils";
import type { Project } from "@/types/project";

interface GitHubSyncPanelProps {
  project: Project;
  onUpdated: (project: Project, message?: string) => void;
}

export function GitHubSyncPanel({ project, onUpdated }: GitHubSyncPanelProps) {
  const [syncing, setSyncing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [manualText, setManualText] = useState("");
  const [showManual, setShowManual] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSync(useManual: boolean) {
    setSyncing(true);
    setError(null);
    setFeedback(null);

    try {
      const payload = useManual
        ? {
            customCommits: manualText
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean)
              .map((message) => ({ message })),
          }
        : { limit: 6 };

      const res = await fetch(`/api/projects/${project.slug}/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to sync commits");
        return;
      }

      const msg = data.warning
        ? `Published ${data.addedCount} update(s). Note: ${data.warning}`
        : `Published ${data.addedCount} client-ready update(s) to the portal.`;
      onUpdated(data.project as Project, msg);
      setManualText("");
      setFeedback(msg);
    } catch {
      setError("Network error while syncing commits.");
    } finally {
      setSyncing(false);
    }
  }

  async function handleDeleteUpdate(updateId: string) {
    setDeletingId(updateId);
    try {
      const res = await fetch(`/api/projects/${project.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deleteUpdateId: updateId }),
      });
      if (res.ok) {
        const data = await res.json();
        onUpdated(data.project as Project, "Update removed from client portal.");
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Card className="p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-950">
            GitHub Commit Translator
          </h3>
          <p className="mt-0.5 text-xs text-zinc-500">
            Repo: <span className="font-mono text-zinc-700">{project.repoUrl}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowManual((prev) => !prev)}
          >
            <GitCommitHorizontal className="h-3.5 w-3.5" />
            {showManual ? "Hide Manual Paste" : "Paste Commits"}
          </Button>
          <Button size="sm" disabled={syncing} onClick={() => void handleSync(false)}>
            {syncing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            Sync from GitHub
          </Button>
        </div>
      </div>

      {showManual && (
        <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5">
          <label className="text-xs font-medium text-zinc-700">
            Paste raw commit messages (one per line — great for private repos):
          </label>
          <textarea
            rows={3}
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            placeholder={
              "feat(billing): add automatic Stripe invoice PDFs\nfix(auth): resolve Safari login timeout"
            }
            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white p-2.5 font-mono text-xs outline-none focus:border-indigo-500"
          />
          <div className="mt-2 flex justify-end">
            <Button
              size="sm"
              disabled={syncing || !manualText.trim()}
              onClick={() => void handleSync(true)}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Translate &amp; Publish
            </Button>
          </div>
        </div>
      )}

      {feedback && (
        <p className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          {feedback}
        </p>
      )}
      {error && (
        <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </p>
      )}

      <div className="mt-4 space-y-2.5">
        {project.updates.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-200 p-4 text-center text-xs text-zinc-500">
            No client updates published yet. Click &ldquo;Sync from GitHub&rdquo; above.
          </p>
        ) : (
          project.updates.slice(0, 6).map((update) => (
            <div
              key={update.id}
              className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge tone="indigo">{update.category}</Badge>
                  <span className="font-mono text-[11px] text-zinc-400">
                    {update.commitShas.join(", ")}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-zinc-400">
                    {formatShortDate(update.publishedAt)}
                  </span>
                  <button
                    type="button"
                    title="Remove update"
                    disabled={deletingId === update.id}
                    onClick={() => void handleDeleteUpdate(update.id)}
                    className="rounded p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-1.5 text-sm font-medium text-zinc-900">{update.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                {update.summary}
              </p>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
