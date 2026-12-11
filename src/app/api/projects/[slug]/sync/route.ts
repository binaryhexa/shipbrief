import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { fetchGitHubCommits } from "@/lib/github/client";
import { translateCommitsToClientUpdates } from "@/lib/github/translator";
import { getPortalProject, publishPortalUpdates } from "@/lib/storage/service";
import { syncGitHubSchema } from "@/lib/validation";
import type { RawGitHubCommit } from "@/types/project";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const project = await getPortalProject(slug);

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const parsed = syncGitHubSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid sync payload" },
        { status: 400 }
      );
    }

    let rawCommits: RawGitHubCommit[] = [];
    let source: "github" | "fallback" | "manual" = "github";
    let warning: string | undefined;

    if (parsed.data.customCommits && parsed.data.customCommits.length > 0) {
      source = "manual";
      rawCommits = parsed.data.customCommits.map((item) => ({
        sha: item.sha || randomUUID().slice(0, 7),
        message: item.message,
        author: project.agencyName,
        date: new Date().toISOString(),
        url: "#",
      }));
    } else {
      const result = await fetchGitHubCommits(project.repoUrl, parsed.data.limit);
      rawCommits = result.commits;
      source = result.source;
      warning = result.warning;
    }

    const existingShas = new Set(project.updates.flatMap((u) => u.commitShas));
    const unseenCommits = rawCommits.filter((c) => !existingShas.has(c.sha));
    const commitsToTranslate =
      unseenCommits.length > 0 ? unseenCommits : rawCommits.slice(0, 3);

    const drafts = await translateCommitsToClientUpdates(
      commitsToTranslate,
      project.name
    );

    const saved = await publishPortalUpdates(project, drafts);
    return NextResponse.json({
      project: saved,
      addedCount: drafts.length,
      source,
      warning,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to sync commits";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
