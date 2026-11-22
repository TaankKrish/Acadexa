import { describe, it, expect } from "vitest";
import {
  loginSchema,
  signupSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  evaluatePasswordStrength,
  validateRedirectUrl,
} from "@/lib/auth/validation";

// ==============================================================================
// Login Schema Tests
// ==============================================================================

describe("loginSchema", () => {
  it("accepts valid email and password", () => {
    const result = loginSchema.safeParse({
      email: "teacher@school.edu.in",
      password: "password123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty email", () => {
    const result = loginSchema.safeParse({ email: "", password: "pass" });
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((i) => i.message);
      expect(messages).toContain("Email is required");
    }
  });

  it("rejects invalid email format", () => {
    const result = loginSchema.safeParse({ email: "notanemail", password: "pass" });
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((i) => i.message);
      expect(messages).toContain("Please enter a valid email address");
    }
  });

  it("rejects empty password", () => {
    const result = loginSchema.safeParse({
      email: "user@example.com",
      password: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((i) => i.message);
      expect(messages).toContain("Password is required");
    }
  });
});

// ==============================================================================
// Signup Schema Tests
// ==============================================================================

describe("signupSchema", () => {
  it("accepts valid signup data", () => {
    const result = signupSchema.safeParse({
      email: "parent@school.edu.in",
      password: "StrongPass1",
      confirmPassword: "StrongPass1",
    });
    expect(result.success).toBe(true);
  });

  it("rejects password shorter than 8 characters", () => {
    const result = signupSchema.safeParse({
      email: "user@example.com",
      password: "Ab1",
      confirmPassword: "Ab1",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((i) => i.message);
      expect(messages.some((m) => m.includes("at least 8 characters"))).toBe(true);
    }
  });

  it("rejects password without uppercase letter", () => {
    const result = signupSchema.safeParse({
      email: "user@example.com",
      password: "lowercase1",
      confirmPassword: "lowercase1",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((i) => i.message);
      expect(messages.some((m) => m.includes("uppercase"))).toBe(true);
    }
  });

  it("rejects password without lowercase letter", () => {
    const result = signupSchema.safeParse({
      email: "user@example.com",
      password: "UPPERCASE1",
      confirmPassword: "UPPERCASE1",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((i) => i.message);
      expect(messages.some((m) => m.includes("lowercase"))).toBe(true);
    }
  });

  it("rejects password without number", () => {
    const result = signupSchema.safeParse({
      email: "user@example.com",
      password: "NoNumberHere",
      confirmPassword: "NoNumberHere",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((i) => i.message);
      expect(messages.some((m) => m.includes("number"))).toBe(true);
    }
  });

  it("rejects mismatched passwords", () => {
    const result = signupSchema.safeParse({
      email: "user@example.com",
      password: "StrongPass1",
      confirmPassword: "DifferentPass2",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((i) => i.message);
      expect(messages.some((m) => m.includes("do not match"))).toBe(true);
    }
  });
});

// ==============================================================================
// Forgot Password Schema Tests
// ==============================================================================

describe("forgotPasswordSchema", () => {
  it("accepts valid email", () => {
    const result = forgotPasswordSchema.safeParse({ email: "admin@school.edu.in" });
    expect(result.success).toBe(true);
  });

  it("rejects empty email", () => {
    const result = forgotPasswordSchema.safeParse({ email: "" });
    expect(result.success).toBe(false);
  });

  it("rejects invalid email", () => {
    const result = forgotPasswordSchema.safeParse({ email: "invalid" });
    expect(result.success).toBe(false);
  });
});

// ==============================================================================
// Reset Password Schema Tests
// ==============================================================================

describe("resetPasswordSchema", () => {
  it("accepts valid password reset", () => {
    const result = resetPasswordSchema.safeParse({
      password: "NewSecure1",
      confirmPassword: "NewSecure1",
    });
    expect(result.success).toBe(true);
  });

  it("rejects mismatched passwords", () => {
    const result = resetPasswordSchema.safeParse({
      password: "NewSecure1",
      confirmPassword: "WrongPass2",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((i) => i.message);
      expect(messages.some((m) => m.includes("do not match"))).toBe(true);
    }
  });

  it("enforces password strength requirements", () => {
    const result = resetPasswordSchema.safeParse({
      password: "weak",
      confirmPassword: "weak",
    });
    expect(result.success).toBe(false);
  });
});

// ==============================================================================
// Password Strength Evaluator Tests
// ==============================================================================

describe("evaluatePasswordStrength", () => {
  it("returns 'Too weak' for empty string", () => {
    const result = evaluatePasswordStrength("");
    expect(result.score).toBe(0);
    expect(result.label).toBe("Too weak");
  });

  it("returns 'Weak' for single criterion met", () => {
    const result = evaluatePasswordStrength("ab");
    expect(result.score).toBe(1);
    expect(result.label).toBe("Weak");
  });

  it("returns 'Good' or higher for strong password", () => {
    const result = evaluatePasswordStrength("StrongPass1!");
    expect(result.score).toBeGreaterThanOrEqual(3);
    expect(["Good", "Strong"]).toContain(result.label);
  });

  it("tracks individual criteria checks", () => {
    const result = evaluatePasswordStrength("MyPass123");
    expect(result.checks.minLength).toBe(true);
    expect(result.checks.hasLowercase).toBe(true);
    expect(result.checks.hasUppercase).toBe(true);
    expect(result.checks.hasNumber).toBe(true);
    expect(result.checks.hasSpecial).toBe(false);
  });
});

// ==============================================================================
// Redirect URL Validation Tests
// ==============================================================================

describe("validateRedirectUrl", () => {
  it("returns /dashboard for null input", () => {
    expect(validateRedirectUrl(null)).toBe("/dashboard");
  });

  it("returns /dashboard for undefined input", () => {
    expect(validateRedirectUrl(undefined)).toBe("/dashboard");
  });

  it("returns /dashboard for empty string", () => {
    expect(validateRedirectUrl("")).toBe("/dashboard");
  });

  it("allows /dashboard path", () => {
    expect(validateRedirectUrl("/dashboard")).toBe("/dashboard");
  });

  it("allows /dashboard sub-paths", () => {
    expect(validateRedirectUrl("/dashboard/admin")).toBe("/dashboard/admin");
  });

  it("allows /dev/ paths", () => {
    expect(validateRedirectUrl("/dev/progress")).toBe("/dev/progress");
  });

  it("blocks absolute http URLs", () => {
    expect(validateRedirectUrl("http://evil.com")).toBe("/dashboard");
  });

  it("blocks absolute https URLs", () => {
    expect(validateRedirectUrl("https://evil.com")).toBe("/dashboard");
  });

  it("blocks protocol-relative URLs", () => {
    expect(validateRedirectUrl("//evil.com")).toBe("/dashboard");
  });

  it("blocks javascript: URIs", () => {
    expect(validateRedirectUrl("javascript:alert(1)")).toBe("/dashboard");
  });

  it("blocks data: URIs", () => {
    expect(validateRedirectUrl("data:text/html,test")).toBe("/dashboard");
  });

  it("blocks non-whitelisted internal paths", () => {
    expect(validateRedirectUrl("/admin/secret")).toBe("/dashboard");
  });

  it("blocks relative paths without /", () => {
    expect(validateRedirectUrl("dashboard")).toBe("/dashboard");
  });
});
