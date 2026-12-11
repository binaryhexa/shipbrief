"use client";

import { useState } from "react";
import { ArrowRight, GitCommitHorizontal, Loader2, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { RawGitHubCommit, TranslatedUpdateDraft, UpdateCategory } from "@/types/project";

interface PreviewResponse {
  repoFullName: string;
  source: "github" | "fallback";
  warning?: string;
  rawCommits: RawGitHubCommit[];
  translatedUpdates: TranslatedUpdateDraft[];
}

const SAMPLE_REPOS = ["vercel/next.js", "shadcn-ui/ui", "supabase/supabase"];

const INITIAL_PREVIEW: PreviewResponse = {
  repoFullName: "northstar/acme-checkout",
  source: "fallback",
  rawCommits: [
    {
      sha: "a4f91c2",
      message: "feat(checkout): add Stripe webhook verification and invoice PDF generation",
      author: "Alex",
      date: new Date().toISOString(),
      url: "#",
    },
    {
      sha: "9b21e80",
      message: "fix(auth): resolve OAuth session refresh race condition on mobile Safari",
      author: "Alex",
      date: new Date().toISOString(),
      url: "#",
    },
    {
      sha: "7c04d11",
      message: "perf(catalog): add SQL composite index and lazy-load collection images",
      author: "Alex",
      date: new Date().toISOString(),
      url: "#",
    },
  ],
  translatedUpdates: [
    {
      title: "New Capability: Checkout — Automated Invoice PDF & Payment Verification",
      summary:
        "Completed work in the checkout area so customers immediately receive verified payment confirmation and PDF invoices.",
      category: "feature",
      impact: "Brings your product closer to launch with new customer-ready functionality.",
      commitShas: ["a4f91c2"],
    },
    {
      title: "Security Hardening: Auth — Reliable Sign-In on Mobile Safari",
      summary:
        "Resolved a timing glitch in one-click sign-in sessions so returning mobile shoppers stay logged in reliably.",
      category: "security",
      impact: "Strengthens account protection and safeguards customer data.",
      commitShas: ["9b21e80"],
    },
    {
      title: "Speed Boost: Catalog — Faster Collection Page Loading",
      summary:
        "Optimized database lookups and image loading in the catalog area so product grids feel noticeably snappier.",
      category: "performance",
      impact: "Reduces waiting time so pages and actions feel noticeably snappier.",
      commitShas: ["7c04d11"],
    },
  ],
};

const categoryTone: Record<UpdateCategory, "indigo" | "emerald" | "amber" | "sky" | "neutral"> = {
  feature: "indigo",
  performance: "emerald",
  security: "sky",
  fix: "amber",
  improvement: "neutral",
};

export function LiveDemoWidget() {
  const [repoInput, setRepoInput] = useState("vercel/next.js");
  const [preview, setPreview] = useState<PreviewResponse>(INITIAL_PREVIEW);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runPreview(targetRepo: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/demo/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl: targetRepo }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not fetch commits from that repo.");
        return;
      }
      setPreview(data as PreviewResponse);
    } catch {
      setError("Network error while generating preview.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="live-demo" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <Badge tone="emerald" className="mb-3">
          Interactive Live Preview
        </Badge>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
          Try it right now with any public GitHub repo
        </h2>
        <p className="mt-3 text-sm text-zinc-600 sm:text-base">
          Watch messy engineering commit logs turn into clean, business-friendly client updates.
        </p>
      </div>

      <Card className="mt-10 overflow-hidden p-4 sm:p-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runPreview(repoInput);
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={repoInput}
            onChange={(e) => setRepoInput(e.target.value)}
            placeholder="owner/repo or https://github.com/owner/repo"
            className="h-11 flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
          />
          <Button type="submit" size="lg" disabled={loading || !repoInput.trim()}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Translating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Translate Commits
              </>
            )}
          </Button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
          <span>Quick try:</span>
          {SAMPLE_REPOS.map((repo) => (
            <button
              key={repo}
              type="button"
              onClick={() => {
                setRepoInput(repo);
                void runPreview(repo);
              }}
              className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-zinc-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-colors cursor-pointer"
            >
              {repo}
            </button>
          ))}
        </div>

        {error && (
          <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </p>
        )}
        {preview.warning && (
          <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            {preview.warning}
          </p>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-zinc-200 bg-zinc-950 p-4 text-zinc-100">
            <div className="mb-3 flex items-center justify-between border-b border-zinc-800 pb-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-mono text-zinc-300">
                <GitCommitHorizontal className="h-4 w-4 text-indigo-400" />
                Raw GitHub Commits ({preview.repoFullName})
              </span>
              <span className="text-zinc-500">What clients hate reading</span>
            </div>
            <ul className="space-y-3 font-mono text-xs">
              {preview.rawCommits.map((commit) => (
                <li
                  key={commit.sha}
                  className="rounded-lg border border-zinc-800/80 bg-zinc-900/70 p-3"
                >
                  <div className="flex items-center justify-between text-[11px] text-zinc-500">
                    <span className="text-indigo-400">{commit.sha}</span>
                    <span>{commit.author}</span>
                  </div>
                  <p className="mt-1 leading-relaxed text-zinc-200">{commit.message}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-4">
            <div className="mb-3 flex items-center justify-between border-b border-indigo-100 pb-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-950">
                <ArrowRight className="h-4 w-4 text-indigo-600" />
                Client-Ready ShipBrief Feed
              </span>
              <span className="text-emerald-700 font-medium">Zero jargon</span>
            </div>
            <ul className="space-y-3">
              {preview.translatedUpdates.map((item, idx) => (
                <li
                  key={`${item.title}-${idx}`}
                  className="rounded-xl border border-zinc-200 bg-white p-3.5 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={categoryTone[item.category]}>{item.category}</Badge>
                    <span className="font-mono text-[11px] text-zinc-400">
                      {item.commitShas.join(", ")}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-zinc-950">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600">{item.summary}</p>
                  <p className="mt-2 text-[11px] font-medium text-emerald-700">
                    Impact: {item.impact}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>
    </section>
  );
}
