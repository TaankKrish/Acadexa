import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock next/navigation redirect
const mockRedirect = vi.fn();
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    mockRedirect(url);
    throw new Error(`NEXT_REDIRECT:${url}`);
  },
}));

// Mock @/lib/supabase/server createClient
const mockSignInWithPassword = vi.fn();
const mockSignUp = vi.fn();
const mockResetPasswordForEmail = vi.fn();
const mockUpdateUser = vi.fn();
const mockSignOut = vi.fn();
const mockExchangeCodeForSession = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    auth: {
      signInWithPassword: mockSignInWithPassword,
      signUp: mockSignUp,
      resetPasswordForEmail: mockResetPasswordForEmail,
      updateUser: mockUpdateUser,
      signOut: mockSignOut,
      exchangeCodeForSession: mockExchangeCodeForSession,
    },
  })),
}));

// Mock @supabase/ssr createServerClient
vi.mock("@supabase/ssr", () => ({
  createServerClient: vi.fn(() => ({
    auth: {
      exchangeCodeForSession: mockExchangeCodeForSession,
    },
  })),
}));

// Mock env
vi.mock("@/lib/env", () => ({
  getSupabaseEnv: vi.fn(() => ({
    url: "https://zrqvyallhhigjvqaeqwt.supabase.co",
    anonKey: "mock-anon-key",
  })),
}));

import {
  loginAction,
  signupAction,
  forgotPasswordAction,
  resetPasswordAction,
  logoutAction,
} from "@/lib/auth/actions";
import { GET as authCallbackHandler } from "@/app/auth/callback/route";
import { NextRequest } from "next/server";

describe("Auth Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("loginAction", () => {
    it("returns error if email or password is missing", async () => {
      const formData = new FormData();
      formData.set("email", "");
      formData.set("password", "");

      const result = await loginAction(formData);
      expect(result.success).toBe(false);
      expect(result.error).toContain("required");
    });

    it("returns friendly error on invalid credentials", async () => {
      mockSignInWithPassword.mockResolvedValueOnce({
        error: { message: "Invalid login credentials" },
      });

      const formData = new FormData();
      formData.set("email", "teacher@school.edu.in");
      formData.set("password", "wrongpass");

      const result = await loginAction(formData);
      expect(result.success).toBe(false);
      expect(result.error).toContain("Invalid email or password");
    });

    it("redirects to safe destination on successful login", async () => {
      mockSignInWithPassword.mockResolvedValueOnce({
        error: null,
      });

      const formData = new FormData();
      formData.set("email", "teacher@school.edu.in");
      formData.set("password", "ValidPass123");
      formData.set("redirect", "/dashboard/teacher");

      await expect(loginAction(formData)).rejects.toThrow("NEXT_REDIRECT:/dashboard/teacher");
      expect(mockRedirect).toHaveBeenCalledWith("/dashboard/teacher");
    });

    it("falls back to /dashboard if open redirect attempt is detected", async () => {
      mockSignInWithPassword.mockResolvedValueOnce({
        error: null,
      });

      const formData = new FormData();
      formData.set("email", "teacher@school.edu.in");
      formData.set("password", "ValidPass123");
      formData.set("redirect", "https://malicious-site.com");

      await expect(loginAction(formData)).rejects.toThrow("NEXT_REDIRECT:/dashboard");
      expect(mockRedirect).toHaveBeenCalledWith("/dashboard");
    });
  });

  describe("signupAction", () => {
    it("returns error if passwords do not match", async () => {
      const formData = new FormData();
      formData.set("email", "parent@school.edu.in");
      formData.set("password", "Pass12345");
      formData.set("confirmPassword", "DifferentPass");

      const result = await signupAction(formData);
      expect(result.success).toBe(false);
      expect(result.error).toContain("do not match");
    });

    it("handles existing user error safely", async () => {
      mockSignUp.mockResolvedValueOnce({
        error: { message: "User already registered" },
      });

      const formData = new FormData();
      formData.set("email", "existing@school.edu.in");
      formData.set("password", "ValidPass1");
      formData.set("confirmPassword", "ValidPass1");

      const result = await signupAction(formData);
      expect(result.success).toBe(false);
      expect(result.error).toContain("already exists");
    });

    it("returns success confirmation on valid signup without exposing roles", async () => {
      mockSignUp.mockResolvedValueOnce({
        error: null,
      });

      const formData = new FormData();
      formData.set("email", "newparent@school.edu.in");
      formData.set("password", "ValidPass1");
      formData.set("confirmPassword", "ValidPass1");

      const result = await signupAction(formData);
      expect(result.success).toBe(true);
      expect(result.message).toContain("check your email");
    });
  });

  describe("forgotPasswordAction", () => {
    it("returns error if email is missing", async () => {
      const formData = new FormData();
      formData.set("email", "");

      const result = await forgotPasswordAction(formData);
      expect(result.success).toBe(false);
      expect(result.error).toContain("required");
    });

    it("returns success message even if email exists to avoid enumeration", async () => {
      mockResetPasswordForEmail.mockResolvedValueOnce({
        error: null,
      });

      const formData = new FormData();
      formData.set("email", "user@school.edu.in");

      const result = await forgotPasswordAction(formData);
      expect(result.success).toBe(true);
      expect(result.message).toContain("you will receive a password reset link");
    });
  });

  describe("resetPasswordAction", () => {
    it("validates password matching", async () => {
      const formData = new FormData();
      formData.set("password", "NewPass123");
      formData.set("confirmPassword", "Mismatch");

      const result = await resetPasswordAction(formData);
      expect(result.success).toBe(false);
      expect(result.error).toContain("do not match");
    });

    it("calls updateUser and returns success", async () => {
      mockUpdateUser.mockResolvedValueOnce({
        error: null,
      });

      const formData = new FormData();
      formData.set("password", "NewPass123");
      formData.set("confirmPassword", "NewPass123");

      const result = await resetPasswordAction(formData);
      expect(result.success).toBe(true);
      expect(result.message).toContain("Password updated successfully");
    });
  });

  describe("logoutAction", () => {
    it("signs out from Supabase and redirects to /login", async () => {
      mockSignOut.mockResolvedValueOnce({ error: null });

      await expect(logoutAction()).rejects.toThrow("NEXT_REDIRECT:/login");
      expect(mockSignOut).toHaveBeenCalled();
      expect(mockRedirect).toHaveBeenCalledWith("/login");
    });
  });
});

describe("Auth Callback Route Handler", () => {
  it("redirects to /login?error=auth_callback_failed if no code provided", async () => {
    const request = new NextRequest("http://localhost:3000/auth/callback");
    const response = await authCallbackHandler(request);

    expect(response.status).toBe(307);
    const location = response.headers.get("location");
    expect(location).toContain("/login");
    expect(location).toContain("error=auth_callback_failed");
  });

  it("exchanges code for session and redirects to recovery page when type=recovery", async () => {
    mockExchangeCodeForSession.mockResolvedValueOnce({ error: null });

    const request = new NextRequest("http://localhost:3000/auth/callback?code=valid-code&type=recovery");
    const response = await authCallbackHandler(request);

    expect(response.status).toBe(307);
    const location = response.headers.get("location");
    expect(location).toContain("/reset-password");
  });

  it("exchanges code for session and redirects to next page on regular confirmation", async () => {
    mockExchangeCodeForSession.mockResolvedValueOnce({ error: null });

    const request = new NextRequest("http://localhost:3000/auth/callback?code=valid-code&next=/dashboard");
    const response = await authCallbackHandler(request);

    expect(response.status).toBe(307);
    const location = response.headers.get("location");
    expect(location).toContain("/dashboard");
  });
});
