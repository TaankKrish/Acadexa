"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { updateProfileSchema } from "./validation";
import type { ProfileActionResult } from "@/types/profile";

/**
 * Server Action: Update the current user's profile.
 * 
 * SECURITY INVARIANTS:
 * 1. User must have an authenticated session verified via auth.getUser().
 * 2. Input is validated using Zod.
 * 3. PostgreSQL RLS update_own_profile guarantees a user can ONLY update their own row (id = auth.uid()).
 * 4. Never trusts a client-supplied user ID; uses user.id from the verified session.
 */
export async function updateProfileAction(
  formData: FormData
): Promise<ProfileActionResult> {
  const { user, isAuthenticated } = await getCurrentUser();
  if (!isAuthenticated || !user) {
    return { success: false, error: "Authentication required to update profile." };
  }

  const rawFullName = formData.get("fullName");
  const rawPhone = formData.get("phone");
  const rawAvatarUrl = formData.get("avatarUrl");

  const validation = updateProfileSchema.safeParse({
    fullName: typeof rawFullName === "string" ? rawFullName.trim() : "",
    phone: typeof rawPhone === "string" ? rawPhone.trim() : "",
    avatarUrl: typeof rawAvatarUrl === "string" ? rawAvatarUrl.trim() : "",
  });

  if (!validation.success) {
    const firstError = validation.error.issues[0]?.message || "Invalid profile data.";
    return { success: false, error: firstError };
  }

  const { fullName, phone, avatarUrl } = validation.data;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      phone: phone || null,
      avatar_url: avatarUrl || null,
    })
    .eq("id", user.id)
    .select("id, full_name, email, phone, avatar_url, created_at, updated_at")
    .single();

  if (error || !data) {
    return {
      success: false,
      error: error?.message || "Failed to update profile. Please try again.",
    };
  }

  revalidatePath("/dashboard", "layout");

  return {
    success: true,
    profile: {
      id: data.id,
      fullName: data.full_name,
      email: data.email,
      phone: data.phone,
      avatarUrl: data.avatar_url,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    },
  };
}
