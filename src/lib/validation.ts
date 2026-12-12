import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().min(2, "Project name must be at least 2 characters").max(80),
  clientName: z.string().min(2, "Client name is required").max(80),
  agencyName: z.string().min(2, "Your name or studio is required").max(80),
  repoUrl: z.string().min(3, "GitHub repo URL or owner/repo is required").max(200),
  baseBudgetUsd: z.coerce.number().min(0).max(10_000_000),
  targetLaunchDate: z.string().min(4),
  accessPin: z.string().max(12).optional().or(z.literal("")),
  initialMilestones: z.array(z.string().min(2).max(100)).optional(),
});

export const syncGitHubSchema = z.object({
  limit: z.coerce.number().min(1).max(20).optional().default(8),
  customCommits: z
    .array(
      z.object({
        message: z.string().min(2),
        sha: z.string().optional(),
      })
    )
    .optional(),
});

export const createMilestoneSchema = z.object({
  title: z.string().min(2).max(100),
  description: z.string().min(2).max(300),
  dueDate: z.string().min(4),
});

export const updateMilestoneSchema = z.object({
  milestoneId: z.string().min(1),
  status: z.enum(["planned", "in_progress", "ready_for_review", "approved"]),
  approvedBy: z.string().max(80).optional(),
});

export const createScopeRequestSchema = z.object({
  title: z.string().min(3, "Please provide a brief title").max(120),
  description: z.string().min(5, "Please describe what you would like added").max(800),
  requestedBy: z.string().min(2, "Your name is required").max(80),
});

export const updateScopeRequestSchema = z.object({
  requestId: z.string().min(1),
  action: z.enum(["quote", "approve", "decline"]),
  estimatedCostUsd: z.coerce.number().min(0).max(1_000_000).optional(),
  estimatedDays: z.coerce.number().min(0).max(365).optional(),
  developerNote: z.string().max(500).optional(),
});

export const demoPreviewSchema = z.object({
  repoUrl: z.string().min(3, "Enter a GitHub repository URL or owner/repo"),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().max(80, "Name must be 80 characters or fewer"),
  agencyName: z
    .string()
    .trim()
    .min(2, "Studio / display name must be at least 2 characters")
    .max(80),
  websiteUrl: z
    .string()
    .trim()
    .max(200)
    .refine(
      (val) =>
        val === "" || val.startsWith("https://") || val.startsWith("http://"),
      "Website must start with https:// or http://"
    ),
  bio: z.string().trim().max(300, "Bio must be 300 characters or fewer"),
  avatarUrl: z.string().trim().max(500).optional(),
});
