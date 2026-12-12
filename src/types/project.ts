export type UserPlan = "starter" | "pro" | "lifetime";
export type UserRole = "member" | "admin";

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  agencyName: string;
  avatarUrl: string;
  websiteUrl: string;
  bio: string;
  role: UserRole;
  plan: UserPlan;
  providers: string[];
  createdAt?: string;
}

export type MilestoneStatus = "planned" | "in_progress" | "ready_for_review" | "approved";

export type UpdateCategory = "feature" | "improvement" | "fix" | "security" | "performance";

export type ScopeRequestStatus =
  | "pending_review"
  | "quoted"
  | "approved"
  | "declined";

export interface Milestone {
  id: string;
  title: string;
  description: string;
  status: MilestoneStatus;
  dueDate: string;
  approvedAt?: string;
  approvedBy?: string;
}

export interface ProgressUpdate {
  id: string;
  title: string;
  summary: string;
  category: UpdateCategory;
  impact: string;
  commitShas: string[];
  publishedAt: string;
}

export interface ScopeRequest {
  id: string;
  title: string;
  description: string;
  requestedBy: string;
  status: ScopeRequestStatus;
  estimatedCostUsd?: number;
  estimatedDays?: number;
  developerNote?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  clientName: string;
  agencyName: string;
  repoUrl: string;
  baseBudgetUsd: number;
  targetLaunchDate: string;
  accessPin?: string;
  showBranding: boolean;
  milestones: Milestone[];
  updates: ProgressUpdate[];
  scopeRequests: ScopeRequest[];
  createdAt: string;
  updatedAt: string;
}

export interface RawGitHubCommit {
  sha: string;
  message: string;
  author: string;
  date: string;
  url: string;
}

export interface TranslatedUpdateDraft {
  title: string;
  summary: string;
  category: UpdateCategory;
  impact: string;
  commitShas: string[];
}
