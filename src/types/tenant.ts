/**
 * Multi-Tenant Security & Context Type Definitions for Acadexa
 *
 * ARCHITECTURAL PRINCIPLES (Source of Truth: docs/ARCHITECTURE.md):
 * 1. User Identity != School Membership:
 *    A user in auth.users may belong to multiple schools with different roles.
 * 2. Tenant Context CANNOT be assumed from client input or cookies without DB verification.
 *    The selection cookie (acadexa_active_school) is only an advisory preference.
 * 3. PostgreSQL Row Level Security (RLS) is the ultimate enforcement boundary.
 */

export type SchoolRole =
  | "principal"
  | "school_admin"
  | "teacher"
  | "student"
  | "parent";

export type MembershipStatus = "active" | "suspended";

export interface SchoolRecord {
  id: string;
  name: string;
  slug: string;
  board: string;
  timezone: string;
  created_at?: string;
  updated_at?: string;
}

export interface SchoolMembershipRecord {
  id: string;
  school_id: string;
  user_id: string;
  role: SchoolRole;
  status: MembershipStatus;
  created_at?: string;
  updated_at?: string;
  schools?: SchoolRecord | null;
}

/**
 * Clean summary of an available school membership for switching
 */
export interface AvailableSchoolMembership {
  schoolId: string;
  schoolName: string;
  schoolSlug: string;
  role: SchoolRole;
  membershipId: string;
}

/**
 * Server-verified active tenant context
 */
export interface ResolvedTenantContext {
  userId: string;
  schoolId: string;
  schoolName: string;
  schoolSlug: string;
  role: SchoolRole;
  membershipId: string;
  availableSchools: AvailableSchoolMembership[];
}

/**
 * Result of resolving tenant context on the server
 */
export type TenantContextResult =
  | {
      status: "authenticated";
      context: ResolvedTenantContext;
    }
  | {
      status: "no_school";
      userId: string;
      email?: string;
      availableSchools: [];
    }
  | {
      status: "unauthenticated";
    };
