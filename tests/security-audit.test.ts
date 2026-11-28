import { describe, it, expect, vi, beforeEach } from "vitest";

// ==============================================================================
// Security Test Suite: Multi-Tenant Isolation & RLS Boundary Verification
// ==============================================================================

const mockRedirect = vi.fn();
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    mockRedirect(url);
    throw new Error(`NEXT_REDIRECT:${url}`);
  },
}));

const mockRevalidatePath = vi.fn();
vi.mock("next/cache", () => ({
  revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args),
}));

let mockCookieStore: Record<string, { value: string }> = {};
const mockSetCookie = vi.fn((name: string, value: string) => {
  mockCookieStore[name] = { value };
});

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) => mockCookieStore[name],
    set: mockSetCookie,
    getAll: () => Object.entries(mockCookieStore).map(([name, { value }]) => ({ name, value })),
  })),
}));

const mockCurrentUser = vi.fn();
vi.mock("@/lib/supabase/auth", () => ({
  getCurrentUser: () => mockCurrentUser(),
}));

const mockSelect = vi.fn();
const mockFrom = vi.fn(() => ({
  select: mockSelect,
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    from: mockFrom,
  })),
}));

import {
  getTenantContext,
  requireTenantContext,
  requireSchoolRole,
  ACTIVE_SCHOOL_COOKIE,
  NoSchoolMembershipError,
  InsufficientRoleError,
} from "@/lib/tenant/context";
import { switchActiveSchoolAction } from "@/lib/tenant/actions";
import type { SchoolRole } from "@/types/tenant";

describe("Phase 1 Security & Tenant Isolation Invariant Suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCookieStore = {};
  });

  const userAlice = {
    id: "usr_alice_school_a",
    email: "alice@dps.edu.in",
    role: "authenticated",
  };

  const userBob = {
    id: "usr_bob_school_b",
    email: "bob@modern.edu.in",
    role: "authenticated",
  };

  const schoolA = {
    id: "00000000-0000-4000-a000-000000000001",
    name: "Delhi Public School RK Puram",
    slug: "dps-rk-puram",
    board: "CBSE",
    timezone: "Asia/Kolkata",
  };

  const schoolB = {
    id: "00000000-0000-4000-b000-000000000002",
    name: "Modern School Barakhamba",
    slug: "modern-school-barakhamba",
    board: "CBSE",
    timezone: "Asia/Kolkata",
  };

  describe("1. Unauthenticated Access & Session Verification", () => {
    it("strictly blocks unauthenticated access in getTenantContext", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: null,
        isAuthenticated: false,
      });

      const result = await getTenantContext();
      expect(result.status).toBe("unauthenticated");
    });

    it("redirects unauthenticated users in requireTenantContext", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: null,
        isAuthenticated: false,
      });

      await expect(requireTenantContext()).rejects.toThrow("NEXT_REDIRECT:/login");
      expect(mockRedirect).toHaveBeenCalledWith("/login");
    });

    it("rejects server action execution when user is unauthenticated", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: null,
        isAuthenticated: false,
      });

      const result = await switchActiveSchoolAction(schoolA.id);
      expect(result.success).toBe(false);
      expect(result.error).toContain("Authentication required");
      expect(mockSetCookie).not.toHaveBeenCalled();
    });
  });

  describe("2. Cross-Tenant Isolation (School A User accessing School B)", () => {
    it("ensures School A user cannot resolve tenant context for School B even if cookie is forged", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: userAlice,
        isAuthenticated: true,
      });

      // User Alice only belongs to School A
      mockSelect.mockReturnValueOnce({
        eq: vi.fn().mockReturnValueOnce({
          eq: vi.fn().mockResolvedValueOnce({
            data: [
              {
                id: "mem_alice_a",
                school_id: schoolA.id,
                role: "teacher",
                status: "active",
                schools: schoolA,
              },
            ],
            error: null,
          }),
        }),
      });

      // Attacker Alice forges cookie to School B
      mockCookieStore[ACTIVE_SCHOOL_COOKIE] = { value: schoolB.id };

      const result = await getTenantContext();
      expect(result.status).toBe("authenticated");
      if (result.status === "authenticated") {
        // Must fallback to verified School A, NEVER School B
        expect(result.context.schoolId).toBe(schoolA.id);
        expect(result.context.schoolId).not.toBe(schoolB.id);
        expect(result.context.schoolName).toBe(schoolA.name);
      }
    });

    it("rejects switchActiveSchoolAction when School A user tries to switch to School B", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: userAlice,
        isAuthenticated: true,
      });

      // Database returns null because Alice has no membership in School B
      mockSelect.mockReturnValueOnce({
        eq: vi.fn().mockReturnValueOnce({
          eq: vi.fn().mockReturnValueOnce({
            eq: vi.fn().mockReturnValueOnce({
              maybeSingle: vi.fn().mockResolvedValueOnce({
                data: null,
                error: null,
              }),
            }),
          }),
        }),
      });

      const result = await switchActiveSchoolAction(schoolB.id);
      expect(result.success).toBe(false);
      expect(result.error).toContain("do not have an active membership");
      expect(mockSetCookie).not.toHaveBeenCalled();
    });
  });

  describe("3. Multi-School Authorized Switching", () => {
    it("allows a multi-school user to switch between verified authorized memberships", async () => {
      const multiSchoolUser = {
        id: "usr_multi_dean",
        email: "dean@foundation.edu",
        role: "authenticated",
      };

      mockCurrentUser.mockResolvedValueOnce({
        user: multiSchoolUser,
        isAuthenticated: true,
      });

      // Database confirms user has active membership in School B
      mockSelect.mockReturnValueOnce({
        eq: vi.fn().mockReturnValueOnce({
          eq: vi.fn().mockReturnValueOnce({
            eq: vi.fn().mockReturnValueOnce({
              maybeSingle: vi.fn().mockResolvedValueOnce({
                data: { id: "mem_dean_b", status: "active" },
                error: null,
              }),
            }),
          }),
        }),
      });

      const result = await switchActiveSchoolAction(schoolB.id);
      expect(result.success).toBe(true);
      expect(result.schoolId).toBe(schoolB.id);
      expect(mockSetCookie).toHaveBeenCalledWith(
        ACTIVE_SCHOOL_COOKIE,
        schoolB.id,
        expect.objectContaining({
          httpOnly: true,
          sameSite: "lax",
          path: "/",
        })
      );
      expect(mockRevalidatePath).toHaveBeenCalledWith("/dashboard", "layout");
    });
  });

  describe("4. Revoked & Inactive Memberships", () => {
    it("blocks suspended memberships from tenant context resolution", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: userBob,
        isAuthenticated: true,
      });

      // Database query filters by status='active' (or returns empty active list)
      mockSelect.mockReturnValueOnce({
        eq: vi.fn().mockReturnValueOnce({
          eq: vi.fn().mockResolvedValueOnce({
            data: [], // No active memberships
            error: null,
          }),
        }),
      });

      const result = await getTenantContext();
      expect(result.status).toBe("no_school");
      if (result.status === "no_school") {
        expect(result.userId).toBe(userBob.id);
        expect(result.availableSchools).toHaveLength(0);
      }
    });

    it("throws NoSchoolMembershipError in requireTenantContext when user has no active memberships", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: userBob,
        isAuthenticated: true,
      });

      mockSelect.mockReturnValueOnce({
        eq: vi.fn().mockReturnValueOnce({
          eq: vi.fn().mockResolvedValueOnce({
            data: [],
            error: null,
          }),
        }),
      });

      await expect(requireTenantContext()).rejects.toThrow(NoSchoolMembershipError);
    });

    it("rejects switchActiveSchoolAction if membership status is suspended", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: userBob,
        isAuthenticated: true,
      });

      // Supabase query filters status = 'active', so a suspended membership returns null
      mockSelect.mockReturnValueOnce({
        eq: vi.fn().mockReturnValueOnce({
          eq: vi.fn().mockReturnValueOnce({
            eq: vi.fn().mockReturnValueOnce({
              maybeSingle: vi.fn().mockResolvedValueOnce({
                data: null, // query with .eq('status', 'active') finds nothing
                error: null,
              }),
            }),
          }),
        }),
      });

      const result = await switchActiveSchoolAction(schoolB.id);
      expect(result.success).toBe(false);
      expect(result.error).toContain("do not have an active membership");
      expect(mockSetCookie).not.toHaveBeenCalled();
    });
  });

  describe("5. Role-Based Access Boundary Enforcement", () => {
    it("allows authorized roles to proceed in requireSchoolRole", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: userAlice,
        isAuthenticated: true,
      });

      mockSelect.mockReturnValueOnce({
        eq: vi.fn().mockReturnValueOnce({
          eq: vi.fn().mockResolvedValueOnce({
            data: [
              {
                id: "mem_alice_principal",
                school_id: schoolA.id,
                role: "principal",
                status: "active",
                schools: schoolA,
              },
            ],
            error: null,
          }),
        }),
      });

      const context = await requireSchoolRole(["principal", "school_admin"]);
      expect(context.role).toBe("principal");
      expect(context.schoolId).toBe(schoolA.id);
    });

    it("throws InsufficientRoleError when user role is not in allowed list", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: userAlice,
        isAuthenticated: true,
      });

      mockSelect.mockReturnValueOnce({
        eq: vi.fn().mockReturnValueOnce({
          eq: vi.fn().mockResolvedValueOnce({
            data: [
              {
                id: "mem_alice_student",
                school_id: schoolA.id,
                role: "student",
                status: "active",
                schools: schoolA,
              },
            ],
            error: null,
          }),
        }),
      });

      // Student tries to access an administrative function
      await expect(requireSchoolRole(["principal", "school_admin"])).rejects.toThrow(
        InsufficientRoleError
      );
    });

    it("distinguishes student, parent, teacher, school_admin, and principal roles", () => {
      const allRoles: SchoolRole[] = ["principal", "school_admin", "teacher", "student", "parent"];
      const adminRoles: SchoolRole[] = ["principal", "school_admin"];
      const staffRoles: SchoolRole[] = ["principal", "school_admin", "teacher"];

      expect(adminRoles.includes("student")).toBe(false);
      expect(adminRoles.includes("parent")).toBe(false);
      expect(adminRoles.includes("teacher")).toBe(false);
      expect(staffRoles.includes("teacher")).toBe(true);
      expect(staffRoles.includes("student")).toBe(false);
    });
  });

  describe("6. Forged & Invalid Input Resistance", () => {
    it("rejects empty, null, or non-string school IDs in switchActiveSchoolAction", async () => {
      // @ts-expect-error Testing runtime bad input
      const resNull = await switchActiveSchoolAction(null);
      expect(resNull.success).toBe(false);

      // @ts-expect-error Testing runtime bad input
      const resUndefined = await switchActiveSchoolAction(undefined);
      expect(resUndefined.success).toBe(false);

      const resEmpty = await switchActiveSchoolAction("");
      expect(resEmpty.success).toBe(false);
    });

    it("safely handles SQL injection attempts or malicious payload strings in school ID", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: userAlice,
        isAuthenticated: true,
      });

      mockSelect.mockReturnValueOnce({
        eq: vi.fn().mockReturnValueOnce({
          eq: vi.fn().mockReturnValueOnce({
            eq: vi.fn().mockReturnValueOnce({
              maybeSingle: vi.fn().mockResolvedValueOnce({
                data: null,
                error: null,
              }),
            }),
          }),
        }),
      });

      const maliciousId = "sch_1'; DROP TABLE schools; --";
      const result = await switchActiveSchoolAction(maliciousId);
      expect(result.success).toBe(false);
      expect(result.error).toContain("do not have an active membership");
      expect(mockSetCookie).not.toHaveBeenCalled();
    });
  });
});
