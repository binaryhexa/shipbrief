import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";

export async function DELETE() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Account deletion is only available when Supabase Auth is active." },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Server secret key is not configured for account deletion." },
      { status: 500 }
    );
  }

  // 1. Clean up any uploaded avatar files in avatars/<userId>/
  const { data: files } = await admin.storage.from("avatars").list(user.id);
  if (files && files.length > 0) {
    const paths = files.map((file) => `${user.id}/${file.name}`);
    await admin.storage.from("avatars").remove(paths);
  }

  // 2. Revoke active sessions before deleting user (prevents lingering tokens)
  await supabase.auth.signOut({ scope: "global" });

  // 3. Delete user from auth.users (cascades profiles, projects, milestones, updates, scope_requests)
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
