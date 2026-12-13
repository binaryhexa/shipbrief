import { randomUUID } from "node:crypto";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { slugify } from "@/lib/utils";
import type {
  Milestone,
  MilestoneStatus,
  ProgressUpdate,
  Project,
  TranslatedUpdateDraft,
  UserProfile,
} from "@/types/project";
import { projectRepository } from "./json-store";
import {
  getAuthenticatedProfile,
  sbAddMilestone,
  sbCreateProject,
  sbCreateScopeRequest,
  sbDeleteProject,
  sbGetProjectBySlug,
  sbListOwnerProjects,
  sbPatchProject,
  sbPublishUpdates,
  sbUpdateMilestoneStatus,
  sbUpdateScopeRequest,
  sbUpdateUserProfile,
} from "./supabase-store";

export async function getCurrentUserProfile(): Promise<UserProfile | null> {
  if (!isSupabaseConfigured()) {
    return {
      id: "local_dev",
      email: "local@shipbrief.dev",
      fullName: "Local Developer",
      agencyName: "Local Demo Workspace",
      avatarUrl: "",
      websiteUrl: "",
      bio: "",
      role: "member",
      plan: "pro",
      providers: ["email"],
    };
  }
  return getAuthenticatedProfile();
}

export async function  updateCurrentUserProfile(input: {
  fullName: string;
  agencyName: string;
  websiteUrl: string;
  bio: string;
  avatarUrl?: string;
}): Promise<UserProfile> {
  if (!isSupabaseConfigured()) {
    return {
      id: "local_dev",
      email: "local@shipbrief.dev",
      fullName: input.fullName,
      agencyName: input.agencyName,
      avatarUrl: input.avatarUrl ?? "",
      websiteUrl: input.websiteUrl,
      bio: input.bio,
      role: "member",
      plan: "pro",
      providers: ["email"],
    };
  }
  return sbUpdateUserProfile(input);
}

export async function listDashboardProjects(): Promise<{
  profile: UserProfile | null;
  projects: Project[];
}> {
  if (!isSupabaseConfigured()) {
    return {
      profile: await getCurrentUserProfile(),
      projects: await projectRepository.listProjects(),
    };
  }

  const profile = await getAuthenticatedProfile();
  if (!profile) return { profile: null, projects: [] };
  const projects = await sbListOwnerProjects(profile.id);
  return { profile, projects };
}

export async function getPortalProject(slug: string): Promise<Project | null> {
  if (!isSupabaseConfigured()) {
    return projectRepository.getProjectBySlug(slug);
  }
  return sbGetProjectBySlug(slug);
}

export async function createPortalProject(input: {
  name: string;
  clientName: string;
  agencyName: string;
  repoUrl: string;
  baseBudgetUsd: number;
  targetLaunchDate: string;
  accessPin?: string;
  initialMilestones?: string[];
}): Promise<Project> {
  const baseSlug = slugify(input.name) || "project";
  const milestonesList =
    input.initialMilestones && input.initialMilestones.length > 0
      ? input.initialMilestones
      : ["Discovery & Architecture", "Core Feature Implementation", "QA & Production Launch"];

  if (!isSupabaseConfigured()) {
    const existing = await projectRepository.getProjectBySlug(baseSlug);
    const slug = existing ? `${baseSlug}-${randomUUID().slice(0, 4)}` : baseSlug;
    const now = new Date().toISOString();
    const milestones: Milestone[] = milestonesList.map((title, idx) => ({
      id: `ms_${randomUUID().slice(0, 8)}`,
      title,
      description: `Agreed SOW deliverable #${idx + 1} for ${input.name}.`,
      status: idx === 0 ? "in_progress" : "planned",
      dueDate: input.targetLaunchDate,
    }));

    return projectRepository.saveProject({
      id: `proj_${randomUUID().slice(0, 8)}`,
      slug,
      name: input.name,
      clientName: input.clientName,
      agencyName: input.agencyName,
      repoUrl: input.repoUrl,
      baseBudgetUsd: input.baseBudgetUsd,
      targetLaunchDate: input.targetLaunchDate,
      accessPin: input.accessPin || "",
      showBranding: true,
      milestones,
      updates: [],
      scopeRequests: [],
      createdAt: now,
      updatedAt: now,
    });
  }

  const profile = await getAuthenticatedProfile();
  if (!profile) {
    throw new Error("Please sign in to create a client portal.");
  }

  const existing = await sbGetProjectBySlug(baseSlug);
  const slug = existing ? `${baseSlug}-${randomUUID().slice(0, 4)}` : baseSlug;

  return sbCreateProject({
    ownerId: profile.id,
    plan: profile.plan,
    slug,
    name: input.name,
    clientName: input.clientName,
    agencyName: input.agencyName,
    repoUrl: input.repoUrl,
    baseBudgetUsd: input.baseBudgetUsd,
    targetLaunchDate: input.targetLaunchDate,
    accessPin: input.accessPin || "",
    initialMilestones: milestonesList,
  });
}

export async function patchPortalProject(
  slug: string,
  patch: {
    repoUrl?: string;
    accessPin?: string;
    showBranding?: boolean;
    deleteUpdateId?: string;
    deleteMilestoneId?: string;
  }
): Promise<Project | null> {
  if (!isSupabaseConfigured()) {
    const project = await projectRepository.getProjectBySlug(slug);
    if (!project) return null;
    return projectRepository.saveProject({
      ...project,
      repoUrl: patch.repoUrl ?? project.repoUrl,
      accessPin: patch.accessPin !== undefined ? patch.accessPin : project.accessPin,
      showBranding:
        patch.showBranding !== undefined ? patch.showBranding : project.showBranding,
      updates: patch.deleteUpdateId
        ? project.updates.filter((u) => u.id !== patch.deleteUpdateId)
        : project.updates,
      milestones: patch.deleteMilestoneId
        ? project.milestones.filter((m) => m.id !== patch.deleteMilestoneId)
        : project.milestones,
    });
  }
  return sbPatchProject(slug, patch);
}

export async function deletePortalProject(slug: string): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    return projectRepository.deleteProject(slug);
  }
  return sbDeleteProject(slug);
}

export async function publishPortalUpdates(
  project: Project,
  drafts: TranslatedUpdateDraft[]
): Promise<Project | null> {
  if (!isSupabaseConfigured()) {
    const now = new Date().toISOString();
    const newUpdates: ProgressUpdate[] = drafts.map((draft) => ({
      id: `upd_${randomUUID().slice(0, 8)}`,
      ...draft,
      publishedAt: now,
    }));
    return projectRepository.saveProject({
      ...project,
      updates: [...newUpdates, ...project.updates],
    });
  }
  return sbPublishUpdates(project.id, project.slug, drafts);
}

export async function addPortalMilestone(
  project: Project,
  input: { title: string; description: string; dueDate: string }
): Promise<Project | null> {
  if (!isSupabaseConfigured()) {
    return projectRepository.saveProject({
      ...project,
      milestones: [
        ...project.milestones,
        {
          id: `ms_${randomUUID().slice(0, 8)}`,
          title: input.title,
          description: input.description,
          status: "planned",
          dueDate: input.dueDate,
        },
      ],
    });
  }
  return sbAddMilestone(project.id, project.slug, input);
}

export async function updatePortalMilestone(
  project: Project,
  milestoneId: string,
  status: MilestoneStatus,
  approvedBy?: string
): Promise<Project | null> {
  if (!isSupabaseConfigured()) {
    const milestones = project.milestones.map((m) => {
      if (m.id !== milestoneId) return m;
      return {
        ...m,
        status,
        approvedAt: status === "approved" ? new Date().toISOString() : undefined,
        approvedBy: status === "approved" ? approvedBy || project.clientName : undefined,
      };
    });
    return projectRepository.saveProject({ ...project, milestones });
  }
  return sbUpdateMilestoneStatus(
    project.slug,
    milestoneId,
    status,
    approvedBy || project.clientName
  );
}

export async function createPortalScopeRequest(
  project: Project,
  input: { title: string; description: string; requestedBy: string }
): Promise<Project | null> {
  if (!isSupabaseConfigured()) {
    return projectRepository.saveProject({
      ...project,
      scopeRequests: [
        {
          id: `sr_${randomUUID().slice(0, 8)}`,
          title: input.title,
          description: input.description,
          requestedBy: input.requestedBy,
          status: "pending_review",
          createdAt: new Date().toISOString(),
        },
        ...project.scopeRequests,
      ],
    });
  }
  return sbCreateScopeRequest(project.id, project.slug, input);
}

export async function updatePortalScopeRequest(
  project: Project,
  input: {
    requestId: string;
    action: "quote" | "approve" | "decline";
    estimatedCostUsd?: number;
    estimatedDays?: number;
    developerNote?: string;
  }
): Promise<Project | null> {
  if (!isSupabaseConfigured()) {
    const scopeRequests = project.scopeRequests.map((req) => {
      if (req.id !== input.requestId) return req;
      if (input.action === "quote") {
        return {
          ...req,
          status: "quoted" as const,
          estimatedCostUsd: input.estimatedCostUsd ?? req.estimatedCostUsd ?? 0,
          estimatedDays: input.estimatedDays ?? req.estimatedDays ?? 1,
          developerNote: input.developerNote ?? req.developerNote,
        };
      }
      return {
        ...req,
        status: input.action === "approve" ? ("approved" as const) : ("declined" as const),
        resolvedAt: new Date().toISOString(),
      };
    });
    return projectRepository.saveProject({ ...project, scopeRequests });
  }
  return sbUpdateScopeRequest(project.slug, input);
}
