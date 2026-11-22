import { describe, it, expect, vi, beforeEach } from "vitest";
import { getCurrentUser, requireAuthUser } from "@/lib/supabase/auth";

// Mock the server client creation
vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(),
}));

import { createClient } from "@/lib/supabase/server";

describe("Session Management & Authentication Infrastructure", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return isAuthenticated=true and user details when a valid session exists", async () => {
    const mockUser = {
      id: "usr_12345_acadexa",
      email: "principal@acadexa.org",
      role: "authenticated",
    };

    (createClient as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: mockUser },
          error: null,
        }),
      },
    });

    const result = await getCurrentUser();
    expect(result.isAuthenticated).toBe(true);
    expect(result.user).toEqual(mockUser);
    expect(result.error).toBeUndefined();

    const requiredUser = await requireAuthUser();
    expect(requiredUser.id).toBe("usr_12345_acadexa");
  });

  it("should return isAuthenticated=false and user=null when no user session is present", async () => {
    (createClient as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: null },
          error: null,
        }),
      },
    });

    const result = await getCurrentUser();
    expect(result.isAuthenticated).toBe(false);
    expect(result.user).toBeNull();
  });

  it("should throw an unauthorized error when requireAuthUser() is called without a session", async () => {
    (createClient as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: null },
          error: { message: "JWT expired" },
        }),
      },
    });

    await expect(requireAuthUser()).rejects.toThrowError(/JWT expired/);
  });

  it("should gracefully handle connection or runtime errors in getCurrentUser()", async () => {
    (createClient as unknown as ReturnType<typeof vi.fn>).mockRejectedValue(
      new Error("Network connection failure")
    );

    const result = await getCurrentUser();
    expect(result.isAuthenticated).toBe(false);
    expect(result.user).toBeNull();
    expect(result.error).toBe("Network connection failure");
  });
});
