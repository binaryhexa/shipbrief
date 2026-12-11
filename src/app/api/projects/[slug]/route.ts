import { NextResponse } from "next/server";
import { z } from "zod";
import {
  deletePortalProject,
  getPortalProject,
  patchPortalProject,
} from "@/lib/storage/service";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

const patchProjectSchema = z.object({
  repoUrl: z.string().min(3).max(200).optional(),
  accessPin: z.string().max(12).optional(),
  showBranding: z.boolean().optional(),
  deleteUpdateId: z.string().optional(),
  deleteMilestoneId: z.string().optional(),
});

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const project = await getPortalProject(slug);

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json({ project });
}

export async function PATCH(request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const body = await request.json();
  const parsed = patchProjectSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid settings payload" },
      { status: 400 }
    );
  }

  const updated = await patchPortalProject(slug, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json({ project: updated });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const deleted = await deletePortalProject(slug);

  if (!deleted) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}
