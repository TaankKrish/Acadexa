"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import {
  ACTIVE_SCHOOL_COOKIE,
  ACTIVE_SCHOOL_COOKIE_OPTIONS,
} from "@/lib/tenant/context";

export interface SwitchSchoolResult {
  success: boolean;
  error?: string;
  schoolId?: string;
}

/**
 * Server Action: Switch the active school context.
 *
 * SECURITY INVARIANTS:
 * 1. Requires verified server authentication.
 * 2. Validates that the requested targetSchoolId genuinely belongs to an ACTIVE membership for this user.
 * 3. Never trusts client-supplied school IDs without database confirmation.
 * 4. Only sets the preference cookie after database verification passes.
 */
export async function switchActiveSchoolAction(
  targetSchoolId: string
): Promise<SwitchSchoolResult> {
  if (!targetSchoolId || typeof targetSchoolId !== "string") {
    return { success: false, error: "Valid school ID is required." };
  }

  // 1. Verify user authentication
  const { user, isAuthenticated } = await getCurrentUser();
  if (!isAuthenticated || !user) {
    return { success: false, error: "Authentication required to switch school context." };
  }

  // 2. Query Supabase to confirm active membership in requested school
  const supabase = await createClient();
  const { data: membership, error } = await supabase
    .from("school_memberships")
    .select("id, status")
    .eq("user_id", user.id)
    .eq("school_id", targetSchoolId)
    .eq("status", "active")
    .maybeSingle();

  if (error || !membership) {
    return {
      success: false,
      error: "You do not have an active membership for the selected school.",
    };
  }

  // 3. Set the verified active school cookie
  const cookieStore = await cookies();
  cookieStore.set(
    ACTIVE_SCHOOL_COOKIE,
    targetSchoolId,
    ACTIVE_SCHOOL_COOKIE_OPTIONS
  );

  // 4. Revalidate application cache so components reflect updated tenant
  revalidatePath("/dashboard", "layout");
  revalidatePath("/", "layout");

  return { success: true, schoolId: targetSchoolId };
}
