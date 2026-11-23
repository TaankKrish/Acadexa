/**
 * Common Type Definitions for Acadexa
 */

export type SchoolRole =
  | "principal"
  | "school_admin"
  | "teacher"
  | "student"
  | "parent";

export type UserRole = SchoolRole | "admin";

export interface TenantContext {
  schoolId: string;
  role: SchoolRole;
  schoolName: string;
}

export type AttendanceStatus = "present" | "absent" | "late" | "half_day" | "excused";
