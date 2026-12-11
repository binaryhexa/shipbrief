import { NextResponse } from "next/server";
import {
  createPortalProject,
  listDashboardProjects,
} from "@/lib/storage/service";
import { createProjectSchema } from "@/lib/validation";

export async function GET() {
  const { profile, projects } = await listDashboardProjects();
  return NextResponse.json({ profile, projects });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createProjectSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid project payload" },
        { status: 400 }
      );
    }

    const project = await createPortalProject(parsed.data);
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create project";
    const status = message.includes("Starter plan") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
