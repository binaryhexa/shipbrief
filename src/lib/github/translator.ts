import type {
  RawGitHubCommit,
  TranslatedUpdateDraft,
  UpdateCategory,
} from "@/types/project";
import { tryGeminiTranslation, tryOpenAITranslation } from "./ai-providers";

const NOISE_PATTERNS = [
  /^merge\s+(pull request|branch)/i,
  /^wip\b/i,
  /^chore\(deps\)/i,
  /^bump\s+/i,
  /^format(ting)?\b/i,
  /^lint\b/i,
];

const JARGON_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bjwt\b/gi, "secure session"],
  [/\boauth\b/gi, "one-click sign-in"],
  [/\bsql\b/gi, "database"],
  [/\bapi\b/gi, "backend integration"],
  [/\bui\/ux\b/gi, "interface experience"],
  [/\bui\b/gi, "interface"],
  [/\bssr\b/gi, "page loading"],
  [/\bci\/cd\b/gi, "deployment pipeline"],
  [/\bwebhook(s)?\b/gi, "automated notification$1"],
  [/\brefactor(ed|ing)?\b/gi, "streamlined"],
  [/\brace condition\b/gi, "timing glitch"],
  [/\bnull pointer\b/gi, "unexpected crash"],
  [/\benv vars?\b/gi, "configuration"],
];

export async function translateCommitsToClientUpdates(
  commits: RawGitHubCommit[],
  projectName: string
): Promise<TranslatedUpdateDraft[]> {
  const meaningful = commits.filter(
    (c) => !NOISE_PATTERNS.some((pattern) => pattern.test(c.message))
  );

  const sourceCommits = meaningful.length > 0 ? meaningful : commits.slice(0, 3);
  if (sourceCommits.length === 0) return [];

  if (process.env.GEMINI_API_KEY) {
    const geminiDrafts = await tryGeminiTranslation(sourceCommits, projectName);
    if (geminiDrafts && geminiDrafts.length > 0) {
      return geminiDrafts;
    }
  }

  if (process.env.OPENAI_API_KEY) {
    const openAIDrafts = await tryOpenAITranslation(sourceCommits, projectName);
    if (openAIDrafts && openAIDrafts.length > 0) {
      return openAIDrafts;
    }
  }

  return sourceCommits.slice(0, 5).map(translateSingleCommitRuleBased);
}

function translateSingleCommitRuleBased(commit: RawGitHubCommit): TranslatedUpdateDraft {
  const raw = commit.message.trim();
  const conventional = raw.match(/^([a-zA-Z]+)(?:\(([^)]+)\))?!?:\s*(.+)$/);

  const rawType = conventional?.[1]?.toLowerCase() ?? "";
  const scope = conventional?.[2]?.trim() ?? "";
  const description = conventional?.[3]?.trim() ?? raw;

  const category = detectCategory(rawType, raw);
  const cleanDescription = humanizeTechnicalText(description);
  const scopeLabel = scope ? `${capitalize(scope)} — ` : "";

  const titlePrefix: Record<UpdateCategory, string> = {
    feature: "New Capability:",
    improvement: "Experience Upgrade:",
    fix: "Stability Fix:",
    security: "Security Hardening:",
    performance: "Speed Boost:",
  };

  const impactByCategory: Record<UpdateCategory, string> = {
    feature: "Brings your product closer to launch with new customer-ready functionality.",
    improvement: "Makes daily workflows smoother and more intuitive for end users.",
    fix: "Prevents user friction and keeps critical flows reliable in production.",
    security: "Strengthens account protection and safeguards customer data.",
    performance: "Reduces waiting time so pages and actions feel noticeably snappier.",
  };

  const title = `${titlePrefix[category]} ${scopeLabel}${capitalize(
    truncate(cleanDescription, 68)
  )}`;

  const summary = buildFriendlySentence(category, scope, cleanDescription);

  return {
    title,
    summary,
    category,
    impact: impactByCategory[category],
    commitShas: [commit.sha],
  };
}

function detectCategory(rawType: string, message: string): UpdateCategory {
  const lower = message.toLowerCase();
  if (rawType === "security" || /security|auth|token|xss|csrf|encrypt/.test(lower)) {
    return "security";
  }
  if (rawType === "perf" || /perf|speed|cache|index|lazy|optimi/.test(lower)) {
    return "performance";
  }
  if (rawType === "fix" || /fix|bug|crash|error|resolve|patch/.test(lower)) {
    return "fix";
  }
  if (rawType === "feat" || /^add\b|^implement\b|^create\b|^build\b/.test(lower)) {
    return "feature";
  }
  return "improvement";
}

function humanizeTechnicalText(input: string): string {
  let result = input
    .replace(/\(\s*#\d+\s*\)/g, "")
    .replace(/#\d+/g, "")
    .replace(/\(\s*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();
  for (const [pattern, replacement] of JARGON_REPLACEMENTS) {
    result = result.replace(pattern, replacement);
  }
  return result.replace(/\.$/, "");
}

function buildFriendlySentence(
  category: UpdateCategory,
  scope: string,
  cleanDescription: string
): string {
  const area = scope ? `in the ${scope} area` : "across the application";
  switch (category) {
    case "feature":
      return `We completed work ${area} to ${cleanDescription.toLowerCase()}. Ready for your review in the preview build.`;
    case "fix":
      return `We resolved an issue ${area} to ${cleanDescription.toLowerCase()}, ensuring a smoother experience for your users.`;
    case "security":
      return `We upgraded security controls ${area} to ${cleanDescription.toLowerCase()}, keeping user sessions and data protected.`;
    case "performance":
      return `We optimized system speed ${area} to ${cleanDescription.toLowerCase()}, improving responsiveness under load.`;
    default:
      return `We refined the product ${area} to ${cleanDescription.toLowerCase()} for better clarity and polish.`;
  }
}

function capitalize(str: string): string {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return `${str.slice(0, maxLen - 1).trimEnd()}…`;
}
