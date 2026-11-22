/**
 * Common Type Definitions for Acadexa
 */

export type UserRole = "principal" | "admin" | "teacher" | "student" | "parent";

export interface TenantContext {
  schoolId: string;
  role: UserRole;
  schoolName: string;
}

export type AttendanceStatus = "present" | "absent" | "late" | "half_day" | "excused";
