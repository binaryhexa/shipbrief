import { NextResponse } from "next/server";
import {
  getCurrentUserProfile,
  updateCurrentUserProfile,
} from "@/lib/storage/service";
import { updateProfileSchema } from "@/lib/validation";

export async function GET() {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ profile });
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
        { status: 400 }
      );
    }

    const profile = await updateCurrentUserProfile(parsed.data);
    return NextResponse.json({ profile });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update profile";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
