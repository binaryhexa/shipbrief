import { NextResponse } from "next/server";
import {
  addPortalMilestone,
  getPortalProject,
  updatePortalMilestone,
} from "@/lib/storage/service";
import { createMilestoneSchema, updateMilestoneSchema } from "@/lib/validation";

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

    const body = await request.json();
    const parsed = createMilestoneSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid milestone" },
        { status: 400 }
      );
    }

    const saved = await addPortalMilestone(project, parsed.data);
    return NextResponse.json({ project: saved }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to add milestone";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const project = await getPortalProject(slug);

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = updateMilestoneSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid milestone update" },
        { status: 400 }
      );
    }

    const saved = await updatePortalMilestone(
      project,
      parsed.data.milestoneId,
      parsed.data.status,
      parsed.data.approvedBy
    );
    return NextResponse.json({ project: saved });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update milestone";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
