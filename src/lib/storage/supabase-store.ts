import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  Milestone,
  MilestoneStatus,
  ProgressUpdate,
  Project,
  ScopeRequest,
  ScopeRequestStatus,
  TranslatedUpdateDraft,
  UpdateCategory,
  UserPlan,
  UserProfile,
} from "@/types/project";

interface DbMilestone {
  id: number;
  title: string;
  description: string;
  status: MilestoneStatus;
  due_date: string;
  approved_at: string | null;
  approved_by: string | null;
}

interface DbUpdate {
  id: number;
  title: string;
  summary: string;
  category: UpdateCategory;
  impact: string;
  commit_shas: string[] | null;
  published_at: string;
}

interface DbScopeRequest {
  id: number;
  title: string;
  description: string;
  requested_by: string;
  status: ScopeRequestStatus;
  estimated_cost_usd: number | null;
  estimated_days: number | null;
  developer_note: string | null;
  created_at: string;
  resolved_at: string | null;
}

interface DbProject {
  id: number;
  owner_id: string | null;
  slug: string;
  name: string;
  client_name: string;
  agency_name: string;
  repo_url: string;
  base_budget_usd: number;
  target_launch_date: string;
  access_pin: string;
  show_branding: boolean;
  created_at: string;
  updated_at: string;
  milestones?: DbMilestone[];
  progress_updates?: DbUpdate[];
  scope_requests?: DbScopeRequest[];
}

const PROJECT_SELECT = `
  id, owner_id, slug, name, client_name, agency_name, repo_url,
  base_budget_usd, target_launch_date, access_pin, show_branding,
  created_at, updated_at,
  milestones ( id, title, description, status, due_date, approved_at, approved_by ),
  progress_updates ( id, title, summary, category, impact, commit_shas, published_at ),
  scope_requests ( id, title, description, requested_by, status, estimated_cost_usd, estimated_days, developer_note, created_at, resolved_at )
`;

function mapDbProject(row: DbProject): Project {
  const milestones: Milestone[] = (row.milestones ?? [])
    .slice()
    .sort((a, b) => a.id - b.id)
    .map((m) => ({
      id: String(m.id),
      title: m.title,
      description: m.description,
      status: m.status,
      dueDate: m.due_date,
      approvedAt: m.approved_at ?? undefined,
      approvedBy: m.approved_by ?? undefined,
    }));

  const updates: ProgressUpdate[] = (row.progress_updates ?? [])
    .slice()
    .sort(
      (a, b) =>
        new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
    )
    .map((u) => ({
      id: String(u.id),
      title: u.title,
      summary: u.summary,
      category: u.category,
      impact: u.impact,
      commitShas: u.commit_shas ?? [],
      publishedAt: u.published_at,
    }));

  const scopeRequests: ScopeRequest[] = (row.scope_requests ?? [])
    .slice()
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    .map((s) => ({
      id: String(s.id),
      title: s.title,
      description: s.description,
      requestedBy: s.requested_by,
      status: s.status,
      estimatedCostUsd: s.estimated_cost_usd ?? undefined,
      estimatedDays: s.estimated_days ?? undefined,
      developerNote: s.developer_note ?? undefined,
      createdAt: s.created_at,
      resolvedAt: s.resolved_at ?? undefined,
    }));

  return {
    id: String(row.id),
    slug: row.slug,
    name: row.name,
    clientName: row.client_name,
    agencyName: row.agency_name,
    repoUrl: row.repo_url,
    baseBudgetUsd: row.base_budget_usd,
    targetLaunchDate: row.target_launch_date,
    accessPin: row.access_pin || "",
    showBranding: row.show_branding,
    milestones,
    updates,
    scopeRequests,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getAuthenticatedProfile(): Promise<UserProfile | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select(
      "id, email, full_name, agency_name, avatar_url, website_url, bio, role, plan, created_at"
    )
    .eq("id", user.id)
    .maybeSingle();

  const rawProviders = Array.isArray(user.app_metadata?.providers)
    ? (user.app_metadata.providers as string[])
    : user.app_metadata?.provider
      ? [String(user.app_metadata.provider)]
      : ["email"];

  return {
    id: user.id,
    email: data?.email ?? user.email ?? "",
    fullName: data?.full_name ?? "",
    agencyName: data?.agency_name ?? "Independent Studio",
    avatarUrl: data?.avatar_url ?? "",
    websiteUrl: data?.website_url ?? "",
    bio: data?.bio ?? "",
    role: data?.role === "admin" ? "admin" : "member",
    plan: (data?.plan as UserPlan) ?? "starter",
    providers: rawProviders,
    createdAt: data?.created_at ?? user.created_at,
  };
}

export async function sbUpdateUserProfile(input: {
  fullName: string;
  agencyName: string;
  websiteUrl: string;
  bio: string;
  avatarUrl?: string;
}): Promise<UserProfile> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("You must be signed in to update your profile.");
  }

  const updatePayload: Record<string, string> = {
    full_name: input.fullName,
    agency_name: input.agencyName,
    website_url: input.websiteUrl,
    bio: input.bio,
  };
  if (input.avatarUrl !== undefined) {
    updatePayload.avatar_url = input.avatarUrl;
  }

  const { error } = await supabase
    .from("profiles")
    .update(updatePayload)
    .eq("id", user.id);

  if (error) {
    throw new Error(error.message);
  }

  const refreshed = await getAuthenticatedProfile();
  if (!refreshed) throw new Error("Profile updated but could not be reloaded.");
  return refreshed;
}

export async function sbListOwnerProjects(ownerId: string): Promise<Project[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_SELECT)
    .eq("owner_id", ownerId)
    .order("updated_at", { ascending: false });

  if (error || !data) return [];
  return (data as unknown as DbProject[]).map(mapDbProject);
}

export async function sbGetProjectBySlug(slug: string): Promise<Project | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_SELECT)
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) return null;
  return mapDbProject(data as unknown as DbProject);
}

export async function sbCreateProject(params: {
  ownerId: string;
  plan: UserPlan;
  slug: string;
  name: string;
  clientName: string;
  agencyName: string;
  repoUrl: string;
  baseBudgetUsd: number;
  targetLaunchDate: string;
  accessPin: string;
  initialMilestones: string[];
}): Promise<Project> {
  const supabase = await createSupabaseServerClient();

  if (params.plan === "starter") {
    const { count } = await supabase
      .from("projects")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", params.ownerId);

    if ((count ?? 0) >= 1) {
      throw new Error(
        "Starter plan is limited to 1 active portal. Upgrade to Pro or Founding Lifetime for unlimited client portals."
      );
    }
  }

  const { data: inserted, error } = await supabase
    .from("projects")
    .insert({
      owner_id: params.ownerId,
      slug: params.slug,
      name: params.name,
      client_name: params.clientName,
      agency_name: params.agencyName,
      repo_url: params.repoUrl,
      base_budget_usd: params.baseBudgetUsd,
      target_launch_date: params.targetLaunchDate,
      access_pin: params.accessPin,
      show_branding: params.plan === "starter",
      is_public_demo: false,
    })
    .select("id")
    .single();

  if (error || !inserted) {
    throw new Error(error?.message ?? "Failed to create project in database");
  }

  if (params.initialMilestones.length > 0) {
    await supabase.from("milestones").insert(
      params.initialMilestones.map((title, idx) => ({
        project_id: inserted.id,
        title,
        description: `Agreed SOW deliverable #${idx + 1} for ${params.name}.`,
        status: idx === 0 ? "in_progress" : "planned",
        due_date: params.targetLaunchDate,
      }))
    );
  }

  const full = await sbGetProjectBySlug(params.slug);
  if (!full) throw new Error("Project created but could not be reloaded");
  return full;
}

export async function sbPatchProject(
  slug: string,
  patch: {
    repoUrl?: string;
    accessPin?: string;
    showBranding?: boolean;
    deleteUpdateId?: string;
    deleteMilestoneId?: string;
  }
): Promise<Project | null> {
  const supabase = await createSupabaseServerClient();

  if (patch.deleteUpdateId) {
    await supabase
      .from("progress_updates")
      .delete()
      .eq("id", Number(patch.deleteUpdateId));
  }

  if (patch.deleteMilestoneId) {
    await supabase
      .from("milestones")
      .delete()
      .eq("id", Number(patch.deleteMilestoneId));
  }

  const updateFields: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (patch.repoUrl !== undefined) updateFields.repo_url = patch.repoUrl;
  if (patch.accessPin !== undefined) updateFields.access_pin = patch.accessPin;
  if (patch.showBranding !== undefined) {
    updateFields.show_branding = patch.showBranding;
  }

  await supabase.from("projects").update(updateFields).eq("slug", slug);
  return sbGetProjectBySlug(slug);
}

export async function sbDeleteProject(slug: string): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  const { error, count } = await supabase
    .from("projects")
    .delete({ count: "exact" })
    .eq("slug", slug);

  return !error && (count ?? 0) > 0;
}

export async function sbPublishUpdates(
  projectId: string,
  slug: string,
  drafts: TranslatedUpdateDraft[]
): Promise<Project | null> {
  const supabase = await createSupabaseServerClient();
  if (drafts.length > 0) {
    const { error } = await supabase.from("progress_updates").insert(
      drafts.map((d) => ({
        project_id: Number(projectId),
        title: d.title,
        summary: d.summary,
        category: d.category,
        impact: d.impact,
        commit_shas: d.commitShas,
      }))
    );
    if (error) {
      throw new Error(error.message);
    }
    await supabase
      .from("projects")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", Number(projectId));
  }
  return sbGetProjectBySlug(slug);
}

export async function sbAddMilestone(
  projectId: string,
  slug: string,
  input: { title: string; description: string; dueDate: string }
): Promise<Project | null> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("milestones").insert({
    project_id: Number(projectId),
    title: input.title,
    description: input.description,
    status: "planned",
    due_date: input.dueDate,
  });
  if (error) throw new Error(error.message);
  return sbGetProjectBySlug(slug);
}

export async function sbUpdateMilestoneStatus(
  slug: string,
  milestoneId: string,
  status: MilestoneStatus,
  approvedBy?: string
): Promise<Project | null> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("milestones")
    .update({
      status,
      approved_at: status === "approved" ? new Date().toISOString() : null,
      approved_by: status === "approved" ? approvedBy ?? "Client" : null,
    })
    .eq("id", Number(milestoneId));

  if (error) throw new Error(error.message);
  return sbGetProjectBySlug(slug);
}

export async function sbCreateScopeRequest(
  projectId: string,
  slug: string,
  input: { title: string; description: string; requestedBy: string }
): Promise<Project | null> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("scope_requests").insert({
    project_id: Number(projectId),
    title: input.title,
    description: input.description,
    requested_by: input.requestedBy,
    status: "pending_review",
  });
  if (error) throw new Error(error.message);
  return sbGetProjectBySlug(slug);
}

export async function sbUpdateScopeRequest(
  slug: string,
  input: {
    requestId: string;
    action: "quote" | "approve" | "decline";
    estimatedCostUsd?: number;
    estimatedDays?: number;
    developerNote?: string;
  }
): Promise<Project | null> {
  const supabase = await createSupabaseServerClient();
  const payload =
    input.action === "quote"
      ? {
          status: "quoted",
          estimated_cost_usd: input.estimatedCostUsd ?? 0,
          estimated_days: input.estimatedDays ?? 1,
          developer_note: input.developerNote ?? "",
        }
      : {
          status: input.action === "approve" ? "approved" : "declined",
          resolved_at: new Date().toISOString(),
        };

  const { error } = await supabase
    .from("scope_requests")
    .update(payload)
    .eq("id", Number(input.requestId));

  if (error) throw new Error(error.message);
  return sbGetProjectBySlug(slug);
}
