import { describe, it, expect, vi, beforeEach } from "vitest";

// ==============================================================================
// Mocks Setup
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

// Mock cookies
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

// Mock Supabase Auth
const mockCurrentUser = vi.fn();
vi.mock("@/lib/supabase/auth", () => ({
  getCurrentUser: () => mockCurrentUser(),
}));

// Mock Supabase Server Client
const mockSelect = vi.fn();
const mockEq = vi.fn();
const mockMaybeSingle = vi.fn();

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

describe("Tenant Context Resolution & Multi-School Isolation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCookieStore = {};
  });

  const testUser = {
    id: "usr_acadexa_test_1",
    email: "teacher@dps.edu.in",
    role: "authenticated",
  };

  const schoolA = {
    id: "sch_alpha_1111",
    name: "Delhi Public School RK Puram",
    slug: "dps-rk-puram",
    board: "CBSE",
    timezone: "Asia/Kolkata",
  };

  const schoolB = {
    id: "sch_beta_2222",
    name: "Modern School Barakhamba",
    slug: "modern-school-barakhamba",
    board: "CBSE",
    timezone: "Asia/Kolkata",
  };

  describe("Membership Resolution (getTenantContext)", () => {
    it("returns 'unauthenticated' status when user has no active session", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: null,
        isAuthenticated: false,
      });

      const result = await getTenantContext();
      expect(result.status).toBe("unauthenticated");
    });

    it("returns 'no_school' status when user has zero school memberships", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: testUser,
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

      const result = await getTenantContext();
      expect(result.status).toBe("no_school");
      if (result.status === "no_school") {
        expect(result.userId).toBe(testUser.id);
        expect(result.availableSchools).toEqual([]);
      }
    });

    it("resolves single school membership cleanly", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: testUser,
        isAuthenticated: true,
      });

      const mockData = [
        {
          id: "mem_111",
          school_id: schoolA.id,
          role: "teacher",
          status: "active",
          schools: schoolA,
        },
      ];

      mockSelect.mockReturnValueOnce({
        eq: vi.fn().mockReturnValueOnce({
          eq: vi.fn().mockResolvedValueOnce({
            data: mockData,
            error: null,
          }),
        }),
      });

      const result = await getTenantContext();
      expect(result.status).toBe("authenticated");
      if (result.status === "authenticated") {
        expect(result.context.schoolId).toBe(schoolA.id);
        expect(result.context.schoolName).toBe(schoolA.name);
        expect(result.context.role).toBe("teacher");
        expect(result.context.membershipId).toBe("mem_111");
        expect(result.context.availableSchools).toHaveLength(1);
      }
    });

    it("resolves multi-school user and respects active school cookie preference", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: testUser,
        isAuthenticated: true,
      });

      const mockData = [
        {
          id: "mem_111",
          school_id: schoolA.id,
          role: "teacher",
          status: "active",
          schools: schoolA,
        },
        {
          id: "mem_222",
          school_id: schoolB.id,
          role: "parent",
          status: "active",
          schools: schoolB,
        },
      ];

      mockSelect.mockReturnValueOnce({
        eq: vi.fn().mockReturnValueOnce({
          eq: vi.fn().mockResolvedValueOnce({
            data: mockData,
            error: null,
          }),
        }),
      });

      // Set cookie to preferred School B
      mockCookieStore[ACTIVE_SCHOOL_COOKIE] = { value: schoolB.id };

      const result = await getTenantContext();
      expect(result.status).toBe("authenticated");
      if (result.status === "authenticated") {
        expect(result.context.schoolId).toBe(schoolB.id);
        expect(result.context.schoolName).toBe(schoolB.name);
        expect(result.context.role).toBe("parent");
        expect(result.context.availableSchools).toHaveLength(2);
      }
    });

    it("safely falls back to first active school if cookie has an invalid school ID", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: testUser,
        isAuthenticated: true,
      });

      const mockData = [
        {
          id: "mem_111",
          school_id: schoolA.id,
          role: "principal",
          status: "active",
          schools: schoolA,
        },
      ];

      mockSelect.mockReturnValueOnce({
        eq: vi.fn().mockReturnValueOnce({
          eq: vi.fn().mockResolvedValueOnce({
            data: mockData,
            error: null,
          }),
        }),
      });

      // Cookie points to arbitrary unassociated school ID
      mockCookieStore[ACTIVE_SCHOOL_COOKIE] = { value: "sch_unauthorized_9999" };

      const result = await getTenantContext();
      expect(result.status).toBe("authenticated");
      if (result.status === "authenticated") {
        // Fallback to School A
        expect(result.context.schoolId).toBe(schoolA.id);
        expect(result.context.role).toBe("principal");
      }
    });

    it("filters out suspended memberships and returns no_school if all are suspended", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: testUser,
        isAuthenticated: true,
      });

      // Database returns empty array when filtering by status='active'
      mockSelect.mockReturnValueOnce({
        eq: vi.fn().mockReturnValueOnce({
          eq: vi.fn().mockResolvedValueOnce({
            data: [], // filtered out at query level
            error: null,
          }),
        }),
      });

      const result = await getTenantContext();
      expect(result.status).toBe("no_school");
    });
  });

  describe("Tenant Authorization Helpers", () => {
    it("requireTenantContext redirects unauthenticated users to /login", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: null,
        isAuthenticated: false,
      });

      await expect(requireTenantContext()).rejects.toThrow("NEXT_REDIRECT:/login");
      expect(mockRedirect).toHaveBeenCalledWith("/login");
    });

    it("requireTenantContext throws NoSchoolMembershipError when user has no school", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: testUser,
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

    it("requireSchoolRole succeeds when user holds a permitted role", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: testUser,
        isAuthenticated: true,
      });

      mockSelect.mockReturnValueOnce({
        eq: vi.fn().mockReturnValueOnce({
          eq: vi.fn().mockResolvedValueOnce({
            data: [
              {
                id: "mem_111",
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

    it("requireSchoolRole throws InsufficientRoleError when user role is not permitted", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: testUser,
        isAuthenticated: true,
      });

      mockSelect.mockReturnValueOnce({
        eq: vi.fn().mockReturnValueOnce({
          eq: vi.fn().mockResolvedValueOnce({
            data: [
              {
                id: "mem_111",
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

      await expect(
        requireSchoolRole(["principal", "school_admin"])
      ).rejects.toThrow(InsufficientRoleError);
    });
  });

  describe("School Switching Server Action (switchActiveSchoolAction)", () => {
    it("rejects switching when user is unauthenticated", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: null,
        isAuthenticated: false,
      });

      const result = await switchActiveSchoolAction(schoolA.id);
      expect(result.success).toBe(false);
      expect(result.error).toContain("Authentication required");
    });

    it("rejects switching to a school where user has no active membership", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: testUser,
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

      const result = await switchActiveSchoolAction("sch_unauthorized_target");
      expect(result.success).toBe(false);
      expect(result.error).toContain("do not have an active membership");
      expect(mockSetCookie).not.toHaveBeenCalled();
    });

    it("successfully validates membership, sets cookie, and revalidates on valid switch", async () => {
      mockCurrentUser.mockResolvedValueOnce({
        user: testUser,
        isAuthenticated: true,
      });

      mockSelect.mockReturnValueOnce({
        eq: vi.fn().mockReturnValueOnce({
          eq: vi.fn().mockReturnValueOnce({
            eq: vi.fn().mockReturnValueOnce({
              maybeSingle: vi.fn().mockResolvedValueOnce({
                data: { id: "mem_valid", status: "active" },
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
});
