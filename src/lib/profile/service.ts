import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/auth";
import type { UserProfile } from "@/types/profile";

/**
 * Retrieves the current authenticated user's profile from public.profiles.
 * Enforces authenticated session check and PostgreSQL RLS.
 */
export async function getCurrentUserProfile(): Promise<UserProfile | null> {
  const { user, isAuthenticated } = await getCurrentUser();
  if (!isAuthenticated || !user) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, phone, avatar_url, created_at, updated_at")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return {
    id: data.id,
    fullName: data.full_name,
    email: data.email,
    phone: data.phone,
    avatarUrl: data.avatar_url,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}
