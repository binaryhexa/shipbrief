import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "./config";

export function createSupabaseBrowserClient() {
  const { url, publishableKey } = getSupabaseConfig();
  if (!url || !publishableKey) {
    throw new Error("Supabase environment variables are not configured.");
  }
  return createBrowserClient(url, publishableKey);
}
