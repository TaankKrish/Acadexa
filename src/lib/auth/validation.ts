import { z } from "zod";

// ==============================================================================
// Acadexa Authentication Validation Schemas
// ==============================================================================

/** Minimum password length per Supabase default and security best practice */
const MIN_PASSWORD_LENGTH = 8;

/**
 * Login form validation schema
 */
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

/**
 * Signup form validation schema with password confirmation
 */
export const signupSchema = z
  .object({
    email: z
      .string()
      .min(1, "Email is required")
      .email("Please enter a valid email address"),
    password: z
      .string()
      .min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`)
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z
      .string()
      .min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type SignupFormValues = z.infer<typeof signupSchema>;

/**
 * Forgot password form validation schema
 */
export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

/**
 * Reset password form validation schema
 */
export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`)
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z
      .string()
      .min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

// ==============================================================================
// Password Strength Utilities
// ==============================================================================

export interface PasswordStrength {
  score: number; // 0-4
  label: "Too weak" | "Weak" | "Fair" | "Good" | "Strong";
  checks: {
    minLength: boolean;
    hasLowercase: boolean;
    hasUppercase: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
}

/**
 * Evaluates password strength for user feedback (not security enforcement).
 */
export function evaluatePasswordStrength(password: string): PasswordStrength {
  const checks = {
    minLength: password.length >= MIN_PASSWORD_LENGTH,
    hasLowercase: /[a-z]/.test(password),
    hasUppercase: /[A-Z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^a-zA-Z0-9]/.test(password),
  };

  const score = Object.values(checks).filter(Boolean).length;

  const labels: Record<number, PasswordStrength["label"]> = {
    0: "Too weak",
    1: "Weak",
    2: "Fair",
    3: "Good",
    4: "Good",
    5: "Strong",
  };

  return {
    score: Math.min(score, 4),
    label: labels[score] ?? "Too weak",
    checks,
  };
}

// ==============================================================================
// Redirect Safety Validation
// ==============================================================================

/** Allowed internal path prefixes for safe redirects */
const SAFE_REDIRECT_PREFIXES = ["/dashboard", "/dev/"];

/**
 * Validates that a redirect destination is a safe internal path.
 * Prevents open redirect attacks by rejecting:
 * - Absolute URLs (http://, https://, //)
 * - Protocol-relative URLs
 * - Non-whitelisted paths
 */
export function validateRedirectUrl(url: string | null | undefined): string {
  const fallback = "/dashboard";

  if (!url || typeof url !== "string") {
    return fallback;
  }

  const trimmed = url.trim();

  // Block empty, absolute URLs, protocol-relative URLs, and javascript: URIs
  if (
    trimmed === "" ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("http:") ||
    trimmed.startsWith("https:") ||
    trimmed.startsWith("javascript:") ||
    trimmed.startsWith("data:")
  ) {
    return fallback;
  }

  // Must start with /
  if (!trimmed.startsWith("/")) {
    return fallback;
  }

  // Must match one of the allowed prefixes
  const isAllowed = SAFE_REDIRECT_PREFIXES.some((prefix) =>
    trimmed.startsWith(prefix)
  );

  return isAllowed ? trimmed : fallback;
}
