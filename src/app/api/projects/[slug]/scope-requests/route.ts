import { NextResponse } from "next/server";
import {
  createPortalScopeRequest,
  getPortalProject,
  updatePortalScopeRequest,
} from "@/lib/storage/service";
import {
  createScopeRequestSchema,
  updateScopeRequestSchema,
} from "@/lib/validation";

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
    const parsed = createScopeRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid scope request" },
        { status: 400 }
      );
    }

    const saved = await createPortalScopeRequest(project, parsed.data);
    return NextResponse.json({ project: saved }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to submit scope request";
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
    const parsed = updateScopeRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid scope update" },
        { status: 400 }
      );
    }

    const saved = await updatePortalScopeRequest(project, parsed.data);
    return NextResponse.json({ project: saved });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update scope request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
