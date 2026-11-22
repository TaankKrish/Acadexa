"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { validateRedirectUrl } from "@/lib/auth/validation";

// ==============================================================================
// Acadexa Server Actions — Authentication Workflows
// ==============================================================================

export interface AuthActionResult {
  success: boolean;
  error?: string;
  message?: string;
}

/**
 * Server Action: Sign in with email and password.
 * Uses Supabase Auth signInWithPassword.
 */
export async function loginAction(formData: FormData): Promise<AuthActionResult> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const redirectTo = formData.get("redirect") as string | null;

  if (!email || !password) {
    return { success: false, error: "Email and password are required." };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    // Map common Supabase auth errors to user-friendly messages
    const message = mapAuthError(error.message);
    return { success: false, error: message };
  }

  // Validate redirect destination to prevent open redirect
  const safeRedirect = validateRedirectUrl(redirectTo);
  redirect(safeRedirect);
}

/**
 * Server Action: Register a new account with email and password.
 * Does NOT assign school membership or roles.
 */
export async function signupAction(formData: FormData): Promise<AuthActionResult> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!email || !password) {
    return { success: false, error: "Email and password are required." };
  }

  if (password !== confirmPassword) {
    return { success: false, error: "Passwords do not match." };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/auth/callback`,
    },
  });

  if (error) {
    const message = mapAuthError(error.message);
    return { success: false, error: message };
  }

  return {
    success: true,
    message:
      "Account created successfully! Please check your email to verify your account before signing in.",
  };
}

/**
 * Server Action: Request a password reset email.
 */
export async function forgotPasswordAction(formData: FormData): Promise<AuthActionResult> {
  const email = formData.get("email") as string;

  if (!email) {
    return { success: false, error: "Email is required." };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/auth/callback?type=recovery`,
  });

  if (error) {
    const message = mapAuthError(error.message);
    return { success: false, error: message };
  }

  // Always return success to avoid email enumeration
  return {
    success: true,
    message:
      "If an account exists with that email, you will receive a password reset link shortly.",
  };
}

/**
 * Server Action: Set a new password (after recovery token exchange).
 */
export async function resetPasswordAction(formData: FormData): Promise<AuthActionResult> {
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!password) {
    return { success: false, error: "Password is required." };
  }

  if (password !== confirmPassword) {
    return { success: false, error: "Passwords do not match." };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.updateUser({
    password,
  });

  if (error) {
    const message = mapAuthError(error.message);
    return { success: false, error: message };
  }

  return {
    success: true,
    message: "Password updated successfully! You can now sign in with your new password.",
  };
}

/**
 * Server Action: Sign out the current user.
 * Clears the Supabase session and redirects to login.
 */
export async function logoutAction(): Promise<never> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

// ==============================================================================
// Error Mapping (private)
// ==============================================================================

function mapAuthError(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("invalid login credentials") || lower.includes("invalid_credentials")) {
    return "Invalid email or password. Please check your credentials and try again.";
  }
  if (lower.includes("email not confirmed")) {
    return "Your email address has not been verified. Please check your inbox for a confirmation link.";
  }
  if (lower.includes("user already registered") || lower.includes("already been registered")) {
    return "An account with this email already exists. Please sign in instead.";
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (lower.includes("password") && lower.includes("weak")) {
    return "Password is too weak. Please use at least 8 characters with a mix of letters and numbers.";
  }
  if (lower.includes("same_password")) {
    return "New password must be different from your current password.";
  }
  if (lower.includes("session_not_found") || lower.includes("not authenticated")) {
    return "Your session has expired. Please request a new password reset link.";
  }

  // Generic fallback — do not expose raw Supabase error messages
  return "An authentication error occurred. Please try again.";
}
