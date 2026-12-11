"use client";

import { useState } from "react";
import { Check, Loader2, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatShortDate, formatUsd } from "@/lib/utils";
import type { Project, ScopeRequest, ScopeRequestStatus } from "@/types/project";

interface ScopeGuardPanelProps {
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
  pending_review: "Needs Quote",
  quoted: "Awaiting Client Approval",
  approved: "Approved & Billable",
  declined: "Declined",
};

export function ScopeGuardPanel({ project, onUpdated }: ScopeGuardPanelProps) {
  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-amber-600" />
          <div>
            <h3 className="text-sm font-semibold text-zinc-950">
              Scope-Creep Guard (Out-of-Scope Queue)
            </h3>
            <p className="text-xs text-zinc-500">
              Attach extra cost &amp; days to client requests before writing code.
            </p>
          </div>
        </div>
        <Badge tone="amber">{project.scopeRequests.length} requests</Badge>
      </div>

      {project.scopeRequests.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-200 p-4 text-center text-xs text-zinc-500">
          No out-of-scope requests yet. When your client asks for extras in the portal, they
          appear here for pricing.
        </p>
      ) : (
        <div className="space-y-3">
          {project.scopeRequests.map((req) => (
            <ScopeRequestRow
              key={req.id}
              slug={project.slug}
              request={req}
              onUpdated={onUpdated}
            />
          ))}
        </div>
      )}
    </Card>
  );
}

function ScopeRequestRow({
  slug,
  request,
  onUpdated,
}: {
  slug: string;
  request: ScopeRequest;
  onUpdated: (project: Project, message?: string) => void;
}) {
  const [cost, setCost] = useState(String(request.estimatedCostUsd ?? 500));
  const [days, setDays] = useState(String(request.estimatedDays ?? 2));
  const [note, setNote] = useState(
    request.developerNote ?? "Outside original SOW. Will begin once approved."
  );
  const [saving, setSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendQuote(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${slug}/scope-requests`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId: request.id,
          action: "quote",
          estimatedCostUsd: Number(cost) || 0,
          estimatedDays: Number(days) || 0,
          developerNote: note,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save quote");
        return;
      }
      onUpdated(data.project as Project, `Quote (${formatUsd(Number(cost) || 0)}) saved & visible in client portal.`);
      setSavedFlag(true);
      setTimeout(() => setSavedFlag(false), 2500);
    } catch {
      setError("Network error while saving quote.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-zinc-950">{request.title}</p>
        <Badge tone={statusTone[request.status]}>{statusLabel[request.status]}</Badge>
      </div>
      <p className="mt-1 text-xs text-zinc-600">{request.description}</p>
      <p className="mt-1 text-[11px] text-zinc-400">
        Requested by {request.requestedBy} on {formatShortDate(request.createdAt)}
      </p>

      {request.status === "pending_review" || request.status === "quoted" ? (
        <form
          onSubmit={sendQuote}
          className="mt-3 grid gap-2 border-t border-zinc-200/70 pt-3 sm:grid-cols-12"
        >
          <input
            type="number"
            min={0}
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            placeholder="Extra $"
            className="h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs outline-none focus:border-indigo-500 sm:col-span-2"
          />
          <input
            type="number"
            min={0}
            value={days}
            onChange={(e) => setDays(e.target.value)}
            placeholder="+Days"
            className="h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs outline-none focus:border-indigo-500 sm:col-span-2"
          />
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Impact note for client"
            className="h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs outline-none focus:border-indigo-500 sm:col-span-5"
          />
          <Button type="submit" size="sm" disabled={saving} className="sm:col-span-3">
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : savedFlag ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Saved!
              </>
            ) : request.status === "quoted" ? (
              "Update Quote"
            ) : (
              "Send Quote"
            )}
          </Button>
          {error && <p className="text-xs text-rose-600 sm:col-span-12">{error}</p>}
        </form>
      ) : (
        <div className="mt-3 flex items-center gap-4 border-t border-zinc-200/70 pt-2.5 text-xs font-medium text-zinc-700">
          <span>Quoted: {formatUsd(request.estimatedCostUsd ?? 0)}</span>
          <span>Timeline: +{request.estimatedDays ?? 0} day(s)</span>
        </div>
      )}
    </div>
  );
}
