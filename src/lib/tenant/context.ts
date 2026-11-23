import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import type {
  SchoolRole,
  ResolvedTenantContext,
  TenantContextResult,
  AvailableSchoolMembership,
  SchoolRecord,
} from "@/types/tenant";

// ==============================================================================
// Active School Selection Cookie Configuration
// ==============================================================================

export const ACTIVE_SCHOOL_COOKIE = "acadexa_active_school";

export const ACTIVE_SCHOOL_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 30, // 30 days
};

// ==============================================================================
// Custom Tenant Exceptions
// ==============================================================================

export class NoSchoolMembershipError extends Error {
  constructor(message = "User has no active school memberships") {
    super(message);
    this.name = "NoSchoolMembershipError";
  }
}

export class InsufficientRoleError extends Error {
  constructor(message = "Forbidden: Insufficient role permissions for this operation") {
    super(message);
    this.name = "InsufficientRoleError";
  }
}

// ==============================================================================
// Server-Side Tenant Context Resolution
// ==============================================================================

/**
 * Resolves the verified multi-tenant context for the current authenticated user.
 *
 * SECURITY INVARIANTS:
 * 1. User identity is authenticated via auth.getUser() server verification.
 * 2. Active memberships are retrieved strictly from PostgreSQL with RLS.
 * 3. The `acadexa_active_school` cookie is ONLY an advisory preference, NEVER an authorization claim.
 * 4. The active school and user role are ALWAYS verified against live database membership records.
 * 5. Suspended memberships are automatically ignored and never grant tenant access.
 */
export async function getTenantContext(): Promise<TenantContextResult> {
  // 1. Verify current authenticated user
  const { user, isAuthenticated } = await getCurrentUser();
  if (!isAuthenticated || !user) {
    return { status: "unauthenticated" };
  }

  // 2. Fetch user's active school memberships from Supabase
  const supabase = await createClient();
  const { data: rawMemberships, error } = await supabase
    .from("school_memberships")
    .select(`
      id,
      school_id,
      role,
      status,
      schools (
        id,
        name,
        slug,
        board,
        timezone
      )
    `)
    .eq("user_id", user.id)
    .eq("status", "active");

  if (error || !rawMemberships) {
    console.error("Tenant resolution error:", error?.message || "Failed to query memberships");
    return {
      status: "no_school",
      userId: user.id,
      email: user.email,
      availableSchools: [],
    };
  }

  // Filter out any entries where school join failed or status is not active
  const activeMemberships = rawMemberships.filter(
    (m) => m.status === "active" && m.schools != null
  );

  if (activeMemberships.length === 0) {
    return {
      status: "no_school",
      userId: user.id,
      email: user.email,
      availableSchools: [],
    };
  }

  // Format clean available schools list
  const availableSchools: AvailableSchoolMembership[] = activeMemberships.map((m) => {
    // Supabase can return joined record as single object or array depending on schema introspection
    const school = Array.isArray(m.schools)
      ? (m.schools[0] as SchoolRecord)
      : (m.schools as unknown as SchoolRecord);

    return {
      schoolId: m.school_id,
      schoolName: school?.name ?? "Unknown School",
      schoolSlug: school?.slug ?? "unknown",
      role: m.role as SchoolRole,
      membershipId: m.id,
    };
  });

  // 3. Inspect active school cookie preference
  const cookieStore = await cookies();
  const preferredSchoolId = cookieStore.get(ACTIVE_SCHOOL_COOKIE)?.value;

  // 4. Verify selection against active memberships
  let selected = availableSchools.find((s) => s.schoolId === preferredSchoolId);

  // If preference cookie is missing, invalid, or belongs to a suspended/deleted school,
  // safely fallback to the first active membership
  if (!selected) {
    selected = availableSchools[0];
  }

  const context: ResolvedTenantContext = {
    userId: user.id,
    schoolId: selected.schoolId,
    schoolName: selected.schoolName,
    schoolSlug: selected.schoolSlug,
    role: selected.role,
    membershipId: selected.membershipId,
    availableSchools,
  };

  return {
    status: "authenticated",
    context,
  };
}

/**
 * Asserts that the current request has a valid, verified tenant context.
 * Redirects unauthenticated users to /login.
 * Throws NoSchoolMembershipError if the user has no active school memberships.
 */
export async function requireTenantContext(): Promise<ResolvedTenantContext> {
  const result = await getTenantContext();

  if (result.status === "unauthenticated") {
    redirect("/login");
  }

  if (result.status === "no_school") {
    throw new NoSchoolMembershipError(
      "Your account is not associated with any active school. Please contact your school administrator."
    );
  }

  return result.context;
}

/**
 * Asserts that the current user has one of the allowed roles within their active school.
 * Throws InsufficientRoleError if the user's role is not in allowedRoles.
 */
export async function requireSchoolRole(
  allowedRoles: SchoolRole[]
): Promise<ResolvedTenantContext> {
  const context = await requireTenantContext();

  if (!allowedRoles.includes(context.role)) {
    throw new InsufficientRoleError(
      `Access denied. Required roles: ${allowedRoles.join(", ")}. Current role: ${context.role}`
    );
  }

  return context;
}
