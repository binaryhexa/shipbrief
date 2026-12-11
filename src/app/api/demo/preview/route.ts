import { NextResponse } from "next/server";
import { fetchGitHubCommits } from "@/lib/github/client";
import { translateCommitsToClientUpdates } from "@/lib/github/translator";
import { demoPreviewSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = demoPreviewSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid repository URL" },
        { status: 400 }
      );
    }

    const fetched = await fetchGitHubCommits(parsed.data.repoUrl, 6);
    const updates = await translateCommitsToClientUpdates(fetched.commits, fetched.repoFullName);

    return NextResponse.json({
      repoFullName: fetched.repoFullName,
      source: fetched.source,
      warning: fetched.warning,
      rawCommits: fetched.commits.slice(0, 4),
      translatedUpdates: updates.slice(0, 4),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not preview repository";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
