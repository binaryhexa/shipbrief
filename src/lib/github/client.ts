import { parseGitHubRepo } from "@/lib/utils";
import type { RawGitHubCommit } from "@/types/project";

interface GitHubCommitApiResponse {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: {
      name: string;
      date: string;
    };
  };
}

export interface FetchCommitsResult {
  repoFullName: string;
  commits: RawGitHubCommit[];
  source: "github" | "fallback";
  warning?: string;
}

export async function fetchGitHubCommits(
  repoUrl: string,
  limit = 8
): Promise<FetchCommitsResult> {
  const parsed = parseGitHubRepo(repoUrl);
  if (!parsed) {
    throw new Error("Invalid GitHub repository URL. Use format: owner/repo or https://github.com/owner/repo");
  }

  const repoFullName = `${parsed.owner}/${parsed.repo}`;
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "ShipBrief-App",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const response = await fetch(
      `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/commits?per_page=${limit}`,
      {
        headers,
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(`Repository "${repoFullName}" was not found or is private.`);
      }
      if (response.status === 403) {
        throw new Error("GitHub API rate limit reached. Add GITHUB_TOKEN in .env.local or paste commits manually.");
      }
      throw new Error(`GitHub API returned status ${response.status}`);
    }

    const data = (await response.json()) as GitHubCommitApiResponse[];
    const commits: RawGitHubCommit[] = data.map((item) => ({
      sha: item.sha.slice(0, 7),
      message: item.commit.message.split("\n")[0].trim(),
      author: item.commit.author?.name || "Developer",
      date: item.commit.author?.date || new Date().toISOString(),
      url: item.html_url,
    }));

    return { repoFullName, commits, source: "github" };
  } catch (error) {
    if (error instanceof Error && error.message.includes("not found")) {
      throw error;
    }

    return {
      repoFullName,
      commits: buildFallbackCommits(parsed.repo),
      source: "fallback",
      warning:
        error instanceof Error
          ? `${error.message} Showing realistic sample commits instead.`
          : "Could not reach GitHub API. Showing realistic sample commits instead.",
    };
  }
}

function buildFallbackCommits(repoName: string): RawGitHubCommit[] {
  const now = Date.now();
  return [
    {
      sha: "a4f91c2",
      message: `feat(checkout): add Stripe webhook verification and invoice PDF generation for ${repoName}`,
      author: "Lead Engineer",
      date: new Date(now - 3_600_000 * 3).toISOString(),
      url: "#",
    },
    {
      sha: "9b21e80",
      message: "fix(auth): resolve OAuth session refresh race condition on mobile Safari",
      author: "Lead Engineer",
      date: new Date(now - 3_600_000 * 14).toISOString(),
      url: "#",
    },
    {
      sha: "7c04d11",
      message: "perf(dashboard): optimize SQL query indexes and lazy-load analytics charts",
      author: "Lead Engineer",
      date: new Date(now - 3_600_000 * 28).toISOString(),
      url: "#",
    },
    {
      sha: "5e82a09",
      message: "feat(onboarding): implement guided workspace setup wizard with email invites",
      author: "Lead Engineer",
      date: new Date(now - 3_600_000 * 48).toISOString(),
      url: "#",
    },
  ];
}
