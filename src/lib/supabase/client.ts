import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/env";

/**
 * Creates an authenticated Supabase client for use in browser / Client Components.
 * Follows the official @supabase/ssr singleton browser pattern.
 */
export function createClient() {
  const { url, anonKey } = getSupabaseEnv();
  return createBrowserClient(url, anonKey);
}
