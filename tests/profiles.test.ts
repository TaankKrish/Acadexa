import { describe, it, expect, vi, beforeEach } from "vitest";
import { updateProfileSchema } from "@/lib/profile/validation";
import { updateProfileAction } from "@/lib/profile/actions";
import { getCurrentUserProfile } from "@/lib/profile/service";

// ==============================================================================
// NOTE ON TEST CLASSIFICATION & LIMITATIONS (SECURITY AUDIT COMPLIANCE):
//
// The tests in this file are Unit & Mocked Integration tests that verify:
// 1. Zod input parsing & sanitization boundaries
// 2. Server Action parameter handling and cache revalidation
// 3. Service layer error handling
//
// THEY DO NOT EXECUTE AGAINST A LIVE POSTGRESQL ENGINE AND DO NOT PROVE THAT
// DATABASE ROW LEVEL SECURITY (RLS) OR COLUMN-LEVEL GRANTS ARE ENFORCED IN POSTGRESQL.
// Real PostgreSQL RLS enforcement must be verified separately via direct SQL / authenticated
// database sessions once migrations are applied.
// ==============================================================================

// Mock next/cache
const mockRevalidatePath = vi.fn();
vi.mock("next/cache", () => ({
  revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args),
}));

// Mock Supabase Auth
const mockCurrentUser = vi.fn();
vi.mock("@/lib/supabase/auth", () => ({
  getCurrentUser: () => mockCurrentUser(),
}));

// Mock Supabase Server Client
const mockSelect = vi.fn();
const mockUpdate = vi.fn();
const mockFrom = vi.fn(() => ({
  select: mockSelect,
  update: mockUpdate,
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    from: mockFrom,
  })),
}));

describe("Phase 2 Milestone 1 — Profiles, Schema & Authorization (Unit & Mocked Integration)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const testUser = {
    id: "usr_profile_test_1",
    email: "teacher.profile@acadexa.test",
    role: "authenticated",
  };

  describe("1. Zod Validation (updateProfileSchema)", () => {
    it("validates valid profile update data", () => {
      const valid = {
        fullName: "Dr. Rajesh Sharma",
        phone: "+91 98765 43210",
        avatarUrl: "https://example.com/avatar.jpg",
      };

      const result = updateProfileSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it("accepts empty optional phone and avatar fields", () => {
      const valid = {
        fullName: "Ananya Iyer",
        phone: "",
        avatarUrl: "",
      };

      const result = updateProfileSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it("rejects full name shorter than 2 characters", () => {
      const invalid = {
        fullName: "A",
        phone: "",
        avatarUrl: "",
      };

      const result = updateProfileSchema.safeParse(invalid);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain("at least 2 characters");
      }
    });

    it("rejects invalid phone format", () => {
      const invalid = {
        fullName: "Rohan Gupta",
        phone: "invalid-phone-abc",
        avatarUrl: "",
      };

      const result = updateProfileSchema.safeParse(invalid);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain("valid phone number");
      }
    });

    it("rejects invalid avatar URL format", () => {
      const invalid = {
        fullName: "Rohan Gupta",
        phone: "",
        avatarUrl: "not-a-url",
      };

      const result = updateProfileSchema.safeParse(invalid);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain("Invalid avatar URL");
      }
    });

    it("ignores non-editable fields like email, id, or created_at if provided in raw payload", () => {
      // Confirms Zod schema strips or ignores non-profile input fields
      const inputWithExtra = {
        fullName: "Pooja Deshmukh",
        phone: "+91 98220 33441",
        avatarUrl: "",
        email: "hacked@evil.com",
        id: "forged-id",
        created_at: "1970-01-01",
      };

      const result = updateProfileSchema.safeParse(inputWithExtra);
      expect(result.success).toBe(true);
      if (result.success) {
        // @ts-expect-error Zod strips unrecognized properties
        expect(result.data.email).toBeUndefined();
        // @ts-expect-error Zod strips unrecognized properties
        expect(result.data.id).toBeUndefined();
      }
    });
  });

  describe("2. Profile Service (getCurrentUserProfile)", () => {
    it("returns null when user is unauthenticated", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: null,
        isAuthenticated: false,
      });

      const profile = await getCurrentUserProfile();
      expect(profile).toBeNull();
    });

    it("retrieves user profile for authenticated user", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: testUser,
        isAuthenticated: true,
      });

      mockSelect.mockReturnValueOnce({
        eq: vi.fn().mockReturnValueOnce({
          maybeSingle: vi.fn().mockResolvedValueOnce({
            data: {
              id: testUser.id,
              full_name: "Teacher Profile",
              email: testUser.email,
              phone: "+91 99999 88888",
              avatar_url: null,
              created_at: "2026-11-28T00:00:00Z",
              updated_at: "2026-11-28T00:00:00Z",
            },
            error: null,
          }),
        }),
      });

      const profile = await getCurrentUserProfile();
      expect(profile).not.toBeNull();
      expect(profile?.fullName).toBe("Teacher Profile");
      expect(profile?.email).toBe(testUser.email);
      expect(profile?.phone).toBe("+91 99999 88888");
    });
  });

  describe("3. Profile Server Action (updateProfileAction)", () => {
    it("rejects unauthenticated profile update attempts", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: null,
        isAuthenticated: false,
      });

      const formData = new FormData();
      formData.set("fullName", "Attacker");

      const result = await updateProfileAction(formData);
      expect(result.success).toBe(false);
      expect(result.error).toContain("Authentication required");
    });

    it("rejects invalid input data with descriptive error", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: testUser,
        isAuthenticated: true,
      });

      const formData = new FormData();
      formData.set("fullName", "");

      const result = await updateProfileAction(formData);
      expect(result.success).toBe(false);
      expect(result.error).toContain("at least 2 characters");
    });

    it("strictly passes only editable fields (fullName, phone, avatarUrl) to Supabase update", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: testUser,
        isAuthenticated: true,
      });

      const mockEq = vi.fn().mockReturnValueOnce({
        select: vi.fn().mockReturnValueOnce({
          single: vi.fn().mockResolvedValueOnce({
            data: {
              id: testUser.id,
              full_name: "Updated Full Name",
              email: testUser.email,
              phone: "+91 98765 00000",
              avatar_url: null,
              created_at: "2026-11-28T00:00:00Z",
              updated_at: "2026-11-28T12:00:00Z",
            },
            error: null,
          }),
        }),
      });

      mockUpdate.mockReturnValueOnce({ eq: mockEq });

      const formData = new FormData();
      formData.set("fullName", "Updated Full Name");
      formData.set("phone", "+91 98765 00000");
      // Attempting to inject un-editable fields through form data
      formData.set("email", "hacked@school.edu.in");
      formData.set("id", "attacker-uuid");

      const result = await updateProfileAction(formData);
      expect(result.success).toBe(true);

      // Verify that the server action strictly updated only full_name, phone, and avatar_url
      expect(mockUpdate).toHaveBeenCalledWith({
        full_name: "Updated Full Name",
        phone: "+91 98765 00000",
        avatar_url: null,
      });

      // Verify that eq is locked to the verified session user.id, never a form value
      expect(mockEq).toHaveBeenCalledWith("id", testUser.id);
      expect(mockRevalidatePath).toHaveBeenCalledWith("/dashboard", "layout");
    });
  });
});
