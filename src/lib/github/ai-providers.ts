import type {
  RawGitHubCommit,
  TranslatedUpdateDraft,
  UpdateCategory,
} from "@/types/project";

const VALID_CATEGORIES = new Set<UpdateCategory>([
  "feature",
  "improvement",
  "fix",
  "security",
  "performance",
]);

const SYSTEM_PROMPT =
  'You translate software git commits into short, clear, non-technical progress updates for paying business clients. Return valid JSON with key "updates" containing an array of 2-4 objects: { "title": string, "summary": string, "category": "feature"|"improvement"|"fix"|"security"|"performance", "impact": string, "commitShas": string[] }. Avoid developer jargon and focus on customer value.';

function buildUserPrompt(commits: RawGitHubCommit[], projectName: string): string {
  return `Project: ${projectName}\nCommits:\n${commits
    .map((c) => `- [${c.sha}] ${c.message}`)
    .join("\n")}`;
}

function sanitizeDrafts(
  raw: unknown,
  fallbackShas: string[]
): TranslatedUpdateDraft[] | null {
  if (!raw || typeof raw !== "object") return null;
  const updates = (raw as { updates?: unknown }).updates;
  if (!Array.isArray(updates)) return null;

  const cleaned: TranslatedUpdateDraft[] = [];
  for (const item of updates) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const title = typeof obj.title === "string" ? obj.title.trim() : "";
    const summary = typeof obj.summary === "string" ? obj.summary.trim() : "";
    const impact = typeof obj.impact === "string" ? obj.impact.trim() : "";
    const rawCat = typeof obj.category === "string" ? obj.category.toLowerCase() : "improvement";
    const category: UpdateCategory = VALID_CATEGORIES.has(rawCat as UpdateCategory)
      ? (rawCat as UpdateCategory)
      : "improvement";
    const commitShas = Array.isArray(obj.commitShas)
      ? obj.commitShas.filter((s): s is string => typeof s === "string")
      : fallbackShas.slice(0, 1);

    if (title && summary) {
      cleaned.push({
        title,
        summary,
        category,
        impact: impact || "Moves your product closer to launch with measurable user value.",
        commitShas: commitShas.length > 0 ? commitShas : fallbackShas.slice(0, 1),
      });
    }
  }

  return cleaned.length > 0 ? cleaned : null;
}

export async function tryGeminiTranslation(
  commits: RawGitHubCommit[],
  projectName: string
): Promise<TranslatedUpdateDraft[] | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: buildUserPrompt(commits, projectName) }],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: "application/json",
        },
      }),
      signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) return null;

    const payload = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const text = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;

    return sanitizeDrafts(
      JSON.parse(text),
      commits.map((c) => c.sha)
    );
  } catch {
    return null;
  }
}

export async function tryOpenAITranslation(
  commits: RawGitHubCommit[],
  projectName: string
): Promise<TranslatedUpdateDraft[] | null> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
        temperature: 0.3,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: buildUserPrompt(commits, projectName) },
        ],
      }),
      signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) return null;
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) return null;

    return sanitizeDrafts(
      JSON.parse(content),
      commits.map((c) => c.sha)
    );
  } catch {
    return null;
  }
}
