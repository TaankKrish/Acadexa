/**
 * Multi-Tenant Security & Context Type Definitions
 * 
 * ARCHITECTURAL RULES (Source of Truth: docs/ARCHITECTURE.md):
 * 1. User Identity != School Membership.
 *    A user in auth.users may belong to multiple schools with different roles.
 * 2. Tenant Context CANNOT be assumed from URL parameters or client input.
 *    It MUST be resolved and validated against verified database records.
 * 3. PostgreSQL Row Level Security (RLS) is the ultimate enforcement boundary.
 */

import type { UserRole } from "@/types";

export interface SchoolSummary {
  id: string;
  name: string;
  slug: string;
  cbseAffiliationNumber?: string;
  isActive: boolean;
}

export interface SchoolMembershipRecord {
  id: string;
  profileId: string;
  schoolId: string;
  role: UserRole;
  isActive: boolean;
  school: SchoolSummary;
}

export interface ResolvedTenantContext {
  schoolId: string;
  role: UserRole;
  schoolName: string;
  profileId: string;
}

/**
 * Future extension point: Resolves active tenant context for an authenticated user.
 * Will be implemented in Phase 1 / Milestone 4 & Phase 2 once database models are deployed.
 */
export type TenantResolver = (
  userId: string,
  targetSchoolId?: string
) => Promise<ResolvedTenantContext | null>;
