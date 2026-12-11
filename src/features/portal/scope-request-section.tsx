"use client";

import { useState } from "react";
import { Check, Loader2, PlusCircle, ShieldAlert, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatShortDate, formatUsd } from "@/lib/utils";
import type { Project, ScopeRequestStatus } from "@/types/project";

interface ScopeRequestSectionProps {
  project: Project;
  onUpdated: (project: Project, message?: string) => void;
}

const statusTone: Record<ScopeRequestStatus, "amber" | "indigo" | "emerald" | "rose"> = {
  pending_review: "amber",
  quoted: "indigo",
  approved: "emerald",
  declined: "rose",
};

const statusLabel: Record<ScopeRequestStatus, string> = {
  pending_review: "Pending Quote (Out of Scope)",
  quoted: "Quote Ready — Action Needed",
  approved: "Approved Extra Scope",
  declined: "Declined",
};

export function ScopeRequestSection({
  project,
  onUpdated,
}: ScopeRequestSectionProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [requestedBy, setRequestedBy] = useState(project.clientName);
  const [submitting, setSubmitting] = useState(false);
  const [actingId, setActingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmitRequest(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${project.slug}/scope-requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, requestedBy }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit request");
        return;
      }
      onUpdated(
        data.project as Project,
        "Change request submitted! The team will respond with a fixed quote."
      );
      setTitle("");
      setDescription("");
      setShowForm(false);
    } catch {
      setError("Network error while submitting request.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleClientDecision(requestId: string, action: "approve" | "decline") {
    setActingId(requestId);
    try {
      const res = await fetch(`/api/projects/${project.slug}/scope-requests`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, action }),
      });
      if (res.ok) {
        const data = await res.json();
        onUpdated(
          data.project as Project,
          action === "approve"
            ? "Extra scope approved and added to project budget!"
            : "Change request declined."
        );
      }
    } finally {
      setActingId(null);
    }
  }

  return (
    <Card className="p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <h2 className="text-base font-semibold text-zinc-950">
              Change Requests &amp; Extra Scope
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Need something outside the original agreement? Request it here for a clear
              fixed quote and timeline impact before work starts.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowForm((prev) => !prev)}
          className="shrink-0"
        >
          <PlusCircle className="h-3.5 w-3.5" />
          {showForm ? "Close Form" : "Request Extra Feature"}
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmitRequest}
          className="mt-4 space-y-3 rounded-xl border border-amber-200 bg-amber-50/40 p-4"
        >
          <p className="text-xs font-medium text-amber-900">
            Note: Requests submitted here are logged as outside the original SOW.{" "}
            {project.agencyName} will reply with an exact cost &amp; timeline estimate for
            your approval.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Feature title (e.g. Export reports to CSV)"
              className="h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-indigo-500"
            />
            <input
              required
              value={requestedBy}
              onChange={(e) => setRequestedBy(e.target.value)}
              placeholder="Your name"
              className="h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what you'd like added and why..."
            className="w-full rounded-lg border border-zinc-200 bg-white p-3 text-sm outline-none focus:border-indigo-500"
          />

          {error && <p className="text-xs text-rose-700">{error}</p>}

          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={submitting}>
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Submit Change Request
            </Button>
          </div>
        </form>
      )}

      <div className="mt-5 space-y-3">
        {project.scopeRequests.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-200 p-5 text-center text-xs text-zinc-500">
            No extra change requests yet. All active work is within the original SOW budget.
          </p>
        ) : (
          project.scopeRequests.map((req) => (
            <div
              key={req.id}
              className="rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-zinc-950">{req.title}</h3>
                <Badge tone={statusTone[req.status]}>{statusLabel[req.status]}</Badge>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                {req.description}
              </p>

              {req.estimatedCostUsd !== undefined && (
                <div className="mt-3 rounded-lg border border-zinc-200 bg-white p-3 text-xs">
                  <div className="flex flex-wrap items-center gap-4 font-semibold text-zinc-900">
                    <span>Estimated Cost: +{formatUsd(req.estimatedCostUsd)}</span>
                    <span>Timeline Impact: +{req.estimatedDays ?? 0} day(s)</span>
                  </div>
                  {req.developerNote && (
                    <p className="mt-1 text-zinc-600">{req.developerNote}</p>
                  )}
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-zinc-400">
                  Requested by {req.requestedBy} on {formatShortDate(req.createdAt)}
                </span>

                {req.status === "quoted" && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={actingId === req.id}
                      onClick={() => void handleClientDecision(req.id, "decline")}
                    >
                      <X className="h-3.5 w-3.5" />
                      Decline
                    </Button>
                    <Button
                      size="sm"
                      disabled={actingId === req.id}
                      onClick={() => void handleClientDecision(req.id, "approve")}
                    >
                      {actingId === req.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Check className="h-3.5 w-3.5" />
                      )}
                      Approve &amp; Add to Scope
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
