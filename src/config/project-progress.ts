/**
 * Acadexa Project Development Progress — Single Source of Truth
 *
 * This structured configuration tracks milestone completion across all 8 development phases
 * as defined in docs/DEVELOPMENT_PLAN.md.
 *
 * All percentages and progress bars are computed dynamically from milestone statuses.
 * NEVER hardcode overall completion percentages.
 */

export type MilestoneStatus = "completed" | "in_progress" | "upcoming" | "blocked";

export interface Milestone {
  id: string; // e.g., 'P0-M1', 'P1-M1', 'P1-M4'
  title: string;
  status: MilestoneStatus;
  description: string;
  completedTasks: string[];
  pendingTasks: string[];
  completedAt?: string;
}

export interface Phase {
  id: string;
  number: number;
  name: string;
  estimatedDuration: string;
  description: string;
  milestones: Milestone[];
}

export interface ProjectProgressData {
  projectName: string;
  tagline: string;
  lastUpdated: string;
  currentPhaseId: string;
  nextMilestoneId: string;
  phases: Phase[];
}

export const projectProgressData: ProjectProgressData = {
  projectName: "Acadexa",
  tagline: "Multi-Tenant School ERP SaaS (CBSE India)",
  lastUpdated: "2026-11-23",
  currentPhaseId: "phase-1",
  nextMilestoneId: "P1-M6",
  phases: [
    {
      id: "phase-0",
      number: 0,
      name: "Planning, Foundation & Verification",
      estimatedDuration: "Completed",
      description:
        "Workstation audit, toolchain verification, Supabase/Stitch MCP discovery, and comprehensive architectural documentation.",
      milestones: [
        {
          id: "P0-M1",
          title: "Planning, Environment Verification & Permanent Documentation",
          status: "completed",
          completedAt: "2026-11-22",
          description:
            "Audit workstation, verify Git remote, audit Supabase baseline (0 tables), author PRD, ARCHITECTURE, DATABASE, DEVELOPMENT_PLAN, and TECHNICAL_GUIDELINES.",
          completedTasks: [
            "Audited Node.js 22 LTS, npm 10, Git 2.47, and Windows environment",
            "Verified Supabase MCP connectivity to project zrqvyallhhigjvqaeqwt",
            "Confirmed public schema 0 tables and clean security/performance advisors",
            "Authored 5 consolidated core architecture and specification documents",
            "Established .gitignore rules and sanitized .env.example",
            "Verified zero credentials in Git and committed Phase 0 foundation locally",
          ],
          pendingTasks: [],
        },
      ],
    },
    {
      id: "phase-1",
      number: 1,
      name: "Design System & Multi-Tenant Authentication",
      estimatedDuration: "7 Days (In Progress)",
      description:
        "Application initialization, design token system, reusable components, Supabase SSR integration, and multi-tenant authentication.",
      milestones: [
        {
          id: "P1-M1",
          title: "Next.js 15 Application Initialization & Quality Baseline",
          status: "completed",
          completedAt: "2026-11-22",
          description:
            "Next.js 15 App Router, React 19, TypeScript strict mode, Tailwind CSS, ESLint, and initial landing page.",
          completedTasks: [
            "Initialized Next.js 15.1.7 with React 19 and App Router",
            "Configured TypeScript strict mode with @/* path aliases",
            "Configured Tailwind CSS with custom theme extensions",
            "Built minimal responsive landing page reflecting Acadexa brand",
            "Passed typecheck, ESLint, and production build with zero errors",
            "Committed locally as feat(phase-1): initialize Acadexa Next.js foundation",
          ],
          pendingTasks: [],
        },
        {
          id: "P1-M2",
          title: "Design System, Stitch Integration & Reusable UI Components",
          status: "completed",
          completedAt: "2026-11-22",
          description:
            "Design tokens (Oxford Navy, Academic Indigo), Radix UI accessible primitives, feedback/data components, and application shell layouts.",
          completedTasks: [
            "Integrated design tokens for brand, surface, and semantic colors",
            "Installed and configured accessible Radix UI primitives and CVA",
            "Built 9 basic components: Button, Input, Label, Badge, Card, Avatar, Separator, Skeleton, Spinner",
            "Built 6 feedback components: Alert, EmptyState, ErrorState, LoadingState, Dialog, ConfirmationDialog",
            "Built 4 data components: Table, StatusIndicator, SearchField, Pagination",
            "Built 5 layout primitives: AppShell, Sidebar, Header, ContentArea, MobileNav",
            "Updated landing page to showcase design system and factual CBSE 9-point grading table",
            "Committed locally as feat(phase-1): establish Acadexa design system",
          ],
          pendingTasks: [],
        },
        {
          id: "P1-M3",
          title: "Supabase Integration, Session Management & Auth Infrastructure",
          status: "completed",
          completedAt: "2026-11-22",
          description:
            "Official @supabase/ssr integration, async cookies, edge session refresh middleware, and server auth.getUser() guard.",
          completedTasks: [
            "Installed @supabase/ssr and @supabase/supabase-js",
            "Created browser client singleton (createBrowserClient)",
            "Created server client with Next.js 15 async cookies() handling",
            "Implemented edge session refresh middleware with /dashboard -> /login redirect",
            "Built trusted server session helper (auth.getUser())",
            "Created protected /dashboard route entry and /login gateway placeholder",
            "Created multi-tenant context resolution type definitions (src/types/tenant.ts)",
            "Authored 8 automated unit tests in Vitest for env validation and auth helpers",
            "Live-tested production server: /dashboard returns HTTP 307 redirect to /login",
            "Committed locally as feat(phase-1): integrate Supabase SSR and session infrastructure",
          ],
          pendingTasks: [],
        },
        {
          id: "P1-M4",
          title: "Authentication UI & Sign-in/Sign-up Workflows",
          status: "completed",
          completedAt: "2026-11-22",
          description:
            "Branded login screen, email/password authentication, registration with password strength, password reset, and auth callback handler.",
          completedTasks: [
            "Built accessible email/password login form with Zod schema validation and password visibility toggle",
            "Implemented account registration with confirm password, password strength indicator, and safe error handling",
            "Built forgot-password request workflow with email dispatch and generic anti-enumeration success message",
            "Built password reset/update page with strength validation and confirm password",
            "Implemented /auth/callback route handler for email verification and recovery token exchange",
            "Built server-side logout action with session clearance and redirect",
            "Updated middleware to redirect authenticated users away from /login, /signup, /forgot-password",
            "Implemented redirect URL safety validator to prevent open redirects",
            "Authored comprehensive unit tests covering validation, actions, callback, and redirect protection (59 total passing tests)",
            "Committed locally as feat(phase-1): implement Supabase authentication workflows",
          ],
          pendingTasks: [],
        },
        {
          id: "P1-M5",
          title: "Multi-School Tenant Context Resolution & Tenant Switcher",
          status: "completed",
          completedAt: "2026-11-23",
          description:
            "Multi-tenant database schema (schools, school_memberships), PostgreSQL RLS policies, helper functions, server-side context resolution, and accessible school switcher component.",
          completedTasks: [
            "Created version-controlled migration (20261123000001_create_schools_and_memberships.sql)",
            "Deployed schools and school_memberships tables with unique constraints, cascade deletion, and indexes",
            "Implemented is_active_school_member() and has_school_role() SECURITY DEFINER functions with search_path protection",
            "Configured and verified mandatory Row-Level Security (RLS) on both tenant tables",
            "Built centralized server-side tenant resolver (getTenantContext, requireTenantContext, requireSchoolRole)",
            "Implemented acadexa_active_school advisory cookie handling with database verification and fallback",
            "Created secure server action switchActiveSchoolAction with membership validation and cache revalidation",
            "Built accessible SchoolSwitcher UI supporting single-school, multi-school dropdown, and unafilliated states",
            "Integrated tenant context into authenticated Dashboard AppShell",
            "Conducted live database verification in Supabase confirming RLS isolation, role checks, and suspended status blocking",
            "Committed locally as feat(phase-1): implement multi-school tenant context and authorization",
          ],
          pendingTasks: [],
        },
        {
          id: "P1-M6",
          title: "End-to-End Authentication Testing & Security Review",
          status: "upcoming",
          description:
            "Automated test coverage for session restoration, token expiry, cookie clearing, and route protection.",
          completedTasks: [],
          pendingTasks: [
            "Playwright test for unauthenticated route redirection",
            "Unit tests for Zod authentication schemas",
            "Verify token refresh behavior on expired sessions",
            "Complete Phase 1 review and exit conditions sign-off",
          ],
        },
      ],
    },
    {
      id: "phase-2",
      number: 2,
      name: "School Administration & Database Foundation",
      estimatedDuration: "10 Days",
      description:
        "Initial PostgreSQL schema migration, RLS policies, school configuration, academic years, classes, students, and teachers.",
      milestones: [
        {
          id: "P2-M1",
          title: "PostgreSQL Multi-Tenant Schema & Mandatory RLS Policies",
          status: "upcoming",
          description:
            "Deploy initial migration (schools, profiles, memberships) with strict RLS policies on all tables.",
          completedTasks: [],
          pendingTasks: [
            "Write 000001_initial_schema.sql with UUIDv4 PKs and school_id FKs",
            "Enable RLS on 100% of tenant tables",
            "Implement auth.current_school_id() helper function",
            "Verify cross-tenant data isolation tests",
          ],
        },
        {
          id: "P2-M2",
          title: "School Profile & Operational Configuration",
          status: "upcoming",
          description:
            "School identity settings, CBSE affiliation numbers, branding logo upload, and attendance preferences.",
          completedTasks: [],
          pendingTasks: [
            "Build School Settings form for Administrators",
            "Supabase Storage integration for school crest upload",
            "Server Action with Zod validation for school profile updates",
          ],
        },
        {
          id: "P2-M3",
          title: "Academic Years & Session Management",
          status: "upcoming",
          description:
            "Create and manage academic sessions (e.g. 2026-2027), active session marker, and session archival.",
          completedTasks: [],
          pendingTasks: [
            "Academic year manager with date range validation",
            "Enforce partial unique index (exactly one active session per school)",
            "Session switching for historic records inspection",
          ],
        },
        {
          id: "P2-M4",
          title: "Class & Section Hierarchy with Class Teacher Assignment",
          status: "upcoming",
          description:
            "Educational hierarchy (Class 1 to 12), sections (A, B), and class teacher designation.",
          completedTasks: [],
          pendingTasks: [
            "Class and section tree manager",
            "Class teacher dropdown selector with vacancy indicators",
            "Unique constraints enforcement on (class_id, section_name)",
          ],
        },
        {
          id: "P2-M5",
          title: "Student Directory, Admissions & Enrollment Workflows",
          status: "upcoming",
          description:
            "Student admission registration, roll number allocation, guardian linking, and CSV bulk import.",
          completedTasks: [],
          pendingTasks: [
            "Student admission form with demographic details",
            "Session enrollment linkage with roll number",
            "Guardian linking junction interface (student_guardians)",
            "CSV bulk student upload parser with row-level validation",
          ],
        },
        {
          id: "P2-M6",
          title: "Teacher Roster & Subject Assignments",
          status: "upcoming",
          description:
            "Faculty directory, employee codes, designations, and section-subject allocation matrix.",
          completedTasks: [],
          pendingTasks: [
            "Teacher profile manager with employee code",
            "Master subject catalog (scholastic vs co-scholastic)",
            "Section-subject-teacher assignment grid",
          ],
        },
      ],
    },
    {
      id: "phase-3",
      number: 3,
      name: "Role-Specific Dashboards",
      estimatedDuration: "8 Days",
      description:
        "Optimized, responsive dashboards tailored to Principal, Administrator, Teacher, Student, and Parent personas.",
      milestones: [
        {
          id: "P3-M1",
          title: "Principal Executive Overview & School-Wide KPIs",
          status: "upcoming",
          description: "School-wide attendance percentage, faculty presence summary, alert feeds, and quick actions.",
          completedTasks: [],
          pendingTasks: ["Executive KPI summary cards", "Today's school attendance gauge", "Recent notices widget"],
        },
        {
          id: "P3-M2",
          title: "School Administrator Operations Console",
          status: "upcoming",
          description: "Operational overview, student admission counters, pending verifications, and system status.",
          completedTasks: [],
          pendingTasks: ["Operations dashboard layout", "Quick admissions launcher", "Session health status"],
        },
        {
          id: "P3-M3",
          title: "Teacher Class & Grading Workspace",
          status: "upcoming",
          description: "Assigned class cards, daily attendance pending alert, marks entry checklist, and timetable.",
          completedTasks: [],
          pendingTasks: ["Class teacher daily checklist", "Assigned subject shortcuts", "Upcoming exam schedules"],
        },
        {
          id: "P3-M4",
          title: "Student Personalized Learning Portal",
          status: "upcoming",
          description: "Personal attendance percentage, timetable, upcoming examinations, and published marks cards.",
          completedTasks: [],
          pendingTasks: ["Personal attendance gauge", "Exam schedule calendar", "Notice circulars stream"],
        },
        {
          id: "P3-M5",
          title: "Parent Multi-Child Portal & Context Switcher",
          status: "upcoming",
          description: "Consolidated guardian dashboard with child tabs, daily attendance alerts, and report cards.",
          completedTasks: [],
          pendingTasks: ["Child selector tabs", "Consolidated attendance status", "Guardian circulars feed"],
        },
      ],
    },
    {
      id: "phase-4",
      number: 4,
      name: "Attendance & Communication",
      estimatedDuration: "8 Days",
      description:
        "Daily student attendance recording, staff attendance logging, and institutional circulars feed.",
      milestones: [
        {
          id: "P4-M1",
          title: "Student Daily Attendance Register & Fast Roll-Call Grid",
          status: "upcoming",
          description: "Fast-entry roll-call interface for Class Teachers with Present/Absent/Late toggles.",
          completedTasks: [],
          pendingTasks: ["Fast-entry attendance grid", "Auto-present default", "Submission lock after cutoff"],
        },
        {
          id: "P4-M2",
          title: "Teacher Attendance & Leave Logging",
          status: "upcoming",
          description: "Staff daily presence and leave tracking for administrative oversight.",
          completedTasks: [],
          pendingTasks: ["Staff check-in register", "Monthly faculty attendance report"],
        },
        {
          id: "P4-M3",
          title: "Attendance Aggregation & Shortfall Alert Engine",
          status: "upcoming",
          description: "Automated cumulative attendance percentages and CBSE 75% shortfall warning alerts.",
          completedTasks: [],
          pendingTasks: ["Cumulative percentage aggregator", "Low-attendance flags (< 75%)"],
        },
        {
          id: "P4-M4",
          title: "School Notices & Audience-Targeted Announcements",
          status: "upcoming",
          description: "Official digital circulars with targeted delivery (All, Class-specific, Teachers, Parents).",
          completedTasks: [],
          pendingTasks: ["Notice authoring interface", "Target audience filtering", "Attachment downloads"],
        },
      ],
    },
    {
      id: "phase-5",
      number: 5,
      name: "Examinations, Marks & CBSE Report Cards",
      estimatedDuration: "12 Days",
      description:
        "Exam terms, date sheets, high-speed tabular marks entry, CBSE grade calculation, and printable report cards.",
      milestones: [
        {
          id: "P5-M1",
          title: "Exam Cycle & Class Date Sheet Scheduler",
          status: "upcoming",
          description: "Configure Periodic Tests, Half-Yearly, Pre-Board, and Annual exam date sheets.",
          completedTasks: [],
          pendingTasks: ["Exam cycle configuration", "Subject max/passing marks scheduler"],
        },
        {
          id: "P5-M2",
          title: "Keyboard-Navigable High-Speed Marks Entry Grid",
          status: "upcoming",
          description: "Spreadsheet-style marks entry with Tab/Enter navigation and boundary validation.",
          completedTasks: [],
          pendingTasks: ["Keyboard grid navigation", "Max marks validation", "Draft vs Finalized submit"],
        },
        {
          id: "P5-M3",
          title: "CBSE Automated Grade & Weightage Calculation Engine",
          status: "upcoming",
          description: "CBSE 9-point and 8-point grading conversions, scholastic + co-scholastic aggregation.",
          completedTasks: [],
          pendingTasks: ["CBSE grading math engine", "Term 1 / Term 2 weightage aggregator"],
        },
        {
          id: "P5-M4",
          title: "Printable CBSE Standard Report Card PDF Engine",
          status: "upcoming",
          description: "High-resolution PDF report cards with school crest, remarks, and download options.",
          completedTasks: [],
          pendingTasks: ["PDF template generator", "Principal authorization gate before release"],
        },
      ],
    },
    {
      id: "phase-6",
      number: 6,
      name: "Testing, Security Hardening & Performance Optimization",
      estimatedDuration: "7 Days",
      description:
        "End-to-end testing, cross-tenant penetration audits, and Lighthouse performance tuning.",
      milestones: [
        {
          id: "P6-M1",
          title: "Playwright End-to-End Test Suite for Core Journeys",
          status: "upcoming",
          description: "Automated E2E tests for login, attendance submission, marks entry, and report cards.",
          completedTasks: [],
          pendingTasks: ["E2E user journey scripts", "Multi-role session test fixtures"],
        },
        {
          id: "P6-M2",
          title: "Cross-Tenant Penetration Testing & RLS Boundary Audit",
          status: "upcoming",
          description: "Automated security tests proving complete isolation between school tenants.",
          completedTasks: [],
          pendingTasks: ["Cross-school data leak penetration test", "Supabase Advisor clean sign-off"],
        },
        {
          id: "P6-M3",
          title: "Performance Optimization & Lighthouse Compliance",
          status: "upcoming",
          description: "Bundle optimization, image caching, database indexing, and Lighthouse score >= 90.",
          completedTasks: [],
          pendingTasks: ["Index optimization on high-frequency tables", "Lighthouse audit >= 90"],
        },
      ],
    },
    {
      id: "phase-7",
      number: 7,
      name: "Deployment, Pilot Launch & Production Readiness",
      estimatedDuration: "5 Days",
      description:
        "Production Vercel deployment, custom domain SSL, pilot CBSE school onboarding, and runbooks.",
      milestones: [
        {
          id: "P7-M1",
          title: "Production Vercel Edge Deployment & Custom Domain",
          status: "upcoming",
          description: "Deploy to production Vercel edge network with SSL and environment variables.",
          completedTasks: [],
          pendingTasks: ["Vercel production configuration", "Custom domain routing"],
        },
        {
          id: "P7-M2",
          title: "Supabase Production Branch & Automated Backups",
          status: "upcoming",
          description: "Configure production Supabase instance with daily backup schedule.",
          completedTasks: [],
          pendingTasks: ["Production Supabase project setup", "Automated daily backup runbook"],
        },
        {
          id: "P7-M3",
          title: "Pilot CBSE School Onboarding & Operational Runbooks",
          status: "upcoming",
          description: "Onboard pilot school (500-1,000 students) and deliver administrator guides.",
          completedTasks: [],
          pendingTasks: ["Pilot school tenant creation", "Admin and teacher user guide"],
        },
      ],
    },
  ],
};

// -----------------------------------------------------------------------------
// DYNAMIC PROGRESS CALCULATION HELPERS
// -----------------------------------------------------------------------------

export interface PhaseProgressSummary {
  phaseId: string;
  phaseNumber: number;
  phaseName: string;
  totalMilestones: number;
  completedMilestones: number;
  inProgressMilestones: number;
  upcomingMilestones: number;
  percentage: number;
}

export interface OverallProgressSummary {
  projectName: string;
  lastUpdated: string;
  totalMilestones: number;
  completedMilestones: number;
  inProgressMilestones: number;
  upcomingMilestones: number;
  percentage: number;
  currentPhase: Phase;
  nextMilestone: Milestone | null;
  phaseSummaries: PhaseProgressSummary[];
}

export function getAllMilestones(data: ProjectProgressData = projectProgressData): Milestone[] {
  return data.phases.flatMap((phase) => phase.milestones);
}

export function calculatePhaseProgress(phase: Phase): PhaseProgressSummary {
  const total = phase.milestones.length;
  const completed = phase.milestones.filter((m) => m.status === "completed").length;
  const inProgress = phase.milestones.filter((m) => m.status === "in_progress").length;
  const upcoming = phase.milestones.filter((m) => m.status === "upcoming").length;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    phaseId: phase.id,
    phaseNumber: phase.number,
    phaseName: phase.name,
    totalMilestones: total,
    completedMilestones: completed,
    inProgressMilestones: inProgress,
    upcomingMilestones: upcoming,
    percentage,
  };
}

export function calculateOverallProgress(
  data: ProjectProgressData = projectProgressData
): OverallProgressSummary {
  const allMilestones = getAllMilestones(data);
  const total = allMilestones.length;
  const completed = allMilestones.filter((m) => m.status === "completed").length;
  const inProgress = allMilestones.filter((m) => m.status === "in_progress").length;
  const upcoming = allMilestones.filter((m) => m.status === "upcoming").length;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  const currentPhase =
    data.phases.find((p) => p.id === data.currentPhaseId) || data.phases[0];

  const nextMilestone =
    allMilestones.find((m) => m.id === data.nextMilestoneId) || null;

  const phaseSummaries = data.phases.map(calculatePhaseProgress);

  return {
    projectName: data.projectName,
    lastUpdated: data.lastUpdated,
    totalMilestones: total,
    completedMilestones: completed,
    inProgressMilestones: inProgress,
    upcomingMilestones: upcoming,
    percentage,
    currentPhase,
    nextMilestone,
    phaseSummaries,
  };
}
