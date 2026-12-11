import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatShortDate } from "@/lib/utils";
import type { ProgressUpdate, UpdateCategory } from "@/types/project";

interface UpdateFeedProps {
  updates: ProgressUpdate[];
}

const categoryTone: Record<UpdateCategory, "indigo" | "emerald" | "amber" | "sky" | "neutral"> = {
  feature: "indigo",
  performance: "emerald",
  security: "sky",
  fix: "amber",
  improvement: "neutral",
};

export function UpdateFeed({ updates }: UpdateFeedProps) {
  return (
    <Card className="p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-zinc-950">
            Recent Progress Updates
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Plain-English summaries translated directly from verified engineering work.
          </p>
        </div>
        <Badge tone="neutral">{updates.length} shipped</Badge>
      </div>

      {updates.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-200 p-8 text-center text-sm text-zinc-500">
          Updates will appear here as soon as the team ships the next milestone.
        </div>
      ) : (
        <div className="space-y-4">
          {updates.map((update) => (
            <article
              key={update.id}
              className="rounded-xl border border-zinc-200/80 bg-white p-4 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge tone={categoryTone[update.category]}>{update.category}</Badge>
                <span className="text-xs text-zinc-400">
                  {formatShortDate(update.publishedAt)}
                </span>
              </div>

              <h3 className="mt-2.5 text-sm font-semibold text-zinc-950">
                {update.title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                {update.summary}
              </p>

              <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-emerald-50/70 px-3 py-2 text-xs text-emerald-800">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>
                  <strong>Business impact:</strong> {update.impact}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </Card>
  );
}
