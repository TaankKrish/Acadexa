import { createClient } from "@/lib/supabase/server";
import type { User } from "@supabase/supabase-js";

export interface AuthSessionResult {
  user: User | null;
  isAuthenticated: boolean;
  error?: string;
}

/**
 * Retrieves the currently authenticated user using trusted server-side verification.
 * Uses auth.getUser() rather than getSession() to guarantee token freshness.
 */
export async function getCurrentUser(): Promise<AuthSessionResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return {
        user: null,
        isAuthenticated: false,
        error: error?.message,
      };
    }

    return {
      user,
      isAuthenticated: true,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to verify session";
    return {
      user: null,
      isAuthenticated: false,
      error: message,
    };
  }
}

/**
 * Asserts that the current request is from an authenticated user.
 * Throws an error if unauthenticated, suitable for Server Actions.
 */
export async function requireAuthUser(): Promise<User> {
  const { user, isAuthenticated, error } = await getCurrentUser();
  if (!isAuthenticated || !user) {
    throw new Error(error || "Unauthorized access: Valid user session required.");
  }
  return user;
}
