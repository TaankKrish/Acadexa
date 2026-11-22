# Acadexa — Master Development Plan & Milestones

**Project:** Acadexa  
**Document Version:** 1.1.0-CONSOLIDATED  
**Status:** APPROVED FOR PLANNING  
**Methodology:** Phased Milestone Engineering with Strict Quality Gates

---

## 1. 8-Phase Master Execution Roadmap

Acadexa follows a disciplined 8-phase construction plan. A phase cannot be marked complete until its **Exit Conditions** are formally verified through automated tests, security scans, and acceptance sign-offs.

```mermaid
flowchart LR
    P0["Phase 0: Planning & Audit"] --> P1["Phase 1: Design & Auth"]
    P1 --> P2["Phase 2: Database & Admin"]
    P2 --> P3["Phase 3: Dashboards"]
    P3 --> P4["Phase 4: Attendance & Notices"]
    P4 --> P5["Phase 5: Exams & Results"]
    P5 --> P6["Phase 6: Hardening & Testing"]
    P6 --> P7["Phase 7: Deployment & Pilot"]
```

---

### Phase 0: Planning, Foundation & Verification (CURRENT PHASE — COMPLETED)
* **Goals:** Audit workstation and remote environments, verify MCP integrations, create complete architectural, database, role, UI, and engineering specifications.
* **Dependencies:** Node.js, Git, Supabase MCP, Google Stitch MCP.
* **Deliverables:** Complete consolidated documentation suite (`docs/`), baseline `.gitignore`, `.env.example`, project `README.md`.
* **Exit Conditions:**
  * All documentation cross-verified with zero architectural contradictions.
  * Supabase development connection verified.
  * No application code or migrations accidentally applied.
  * Clean Git repository with initial documentation commit.

---

### Phase 1: Design System & Multi-Tenant Authentication
* **Estimated Duration:** 7 Days
* **Goals:** Initialize Next.js 15 App Router project, configure Tailwind CSS design system tokens, implement Supabase Auth with multi-tenant session context and role-based route middleware.
* **Dependencies:** Phase 0 completion.
* **Deliverables:**
  * Next.js 15 application shell with TypeScript and Tailwind CSS.
  * Login view with email/password and magic link support.
  * Multi-school context resolver and interactive tenant switcher.
  * Protected route middleware `(dashboard)/[role]/`.
* **Daily Work Breakdown:**
  * *Day 1:* Initialize Next.js project with ESLint, Prettier, Tailwind CSS, and Radix UI.
  * *Day 2:* Configure design tokens, color palette, typography, and standard layout shells.
  * *Day 3:* Install `@supabase/ssr` and configure client, server, and middleware helpers.
  * *Day 4:* Build login and password reset flows with Zod validation.
  * *Day 5:* Implement `school_memberships` context resolution and session cookie binding.
  * *Day 6:* Build tenant switcher UI for users with multiple active roles.
  * *Day 7:* End-to-end authentication testing with mock user sessions; Phase 1 review.
* **Acceptance Criteria:**
  * Zero unauthorized route access permitted.
  * Session token properly holds active `school_id`.
* **Exit Conditions:** Passing authentication and tenant resolution tests in Vitest.

---

### Phase 2: School Administration & Database Foundation
* **Estimated Duration:** 10 Days
* **Goals:** Apply foundational PostgreSQL migrations, enable RLS across all tables, build school configuration, academic year, class/section, student, and teacher management modules.
* **Dependencies:** Phase 1 completion.
* **Deliverables:**
  * Initial database migrations (`000001_initial_schema.sql`) with RLS policies.
  * Admin console for School Configuration and Academic Years.
  * Class and Section manager with teacher assignment.
  * Student directory with admission workflow and CSV bulk import.
  * Teacher roster with employee code and subject assignment.
* **Exit Conditions:**
  * 100% of tables have RLS enabled with automated tests proving cross-tenant access is blocked.
  * Admin can successfully create an academic session, class, section, student, and teacher.

---

### Phase 3: Role-Specific Dashboards
* **Estimated Duration:** 8 Days
* **Goals:** Build optimized, responsive dashboards tailored to Principal, Administrator, Teacher, Student, and Parent personas.
* **Dependencies:** Phase 2 completion.
* **Deliverables:**
  * Principal Executive Dashboard (KPI metrics, attendance overview, quick alerts).
  * Teacher Portal (Assigned sections, daily attendance checklist, upcoming exams).
  * Student Portal (Personal attendance gauge, timetable, exam calendar).
  * Parent Portal (Multi-child switcher, consolidated alerts, report card access).
* **Exit Conditions:**
  * All dashboards render within 500ms using React Server Components.
  * Parent dashboard properly switches context across multiple linked children.

---

### Phase 4: Attendance & Communication
* **Estimated Duration:** 8 Days
* **Goals:** Implement daily student attendance recording, teacher attendance logging, and the institutional notices/announcements feed.
* **Dependencies:** Phase 3 completion.
* **Deliverables:**
  * Fast-entry student attendance grid for Class Teachers.
  * Daily teacher attendance register for Administrators.
  * Cumulative attendance percentage engine with low-attendance warnings.
  * School announcements publisher with targeted audience filters (Class, Role).
* **Exit Conditions:**
  * Attendance records adhere strictly to unique constraints (one record per student per date).
  * Notice feeds properly respect audience targeting filters.

---

### Phase 5: Examinations, Marks & CBSE Report Cards
* **Estimated Duration:** 12 Days
* **Goals:** Implement examination term scheduling, high-speed tabular marks entry, automated grade calculation, and printable CBSE report card generation.
* **Dependencies:** Phase 4 completion.
* **Deliverables:**
  * Exam term and date sheet scheduler per class.
  * Keyboard-accessible marks entry grid with real-time validation against maximum marks.
  * CBSE grading engine (A1 through E conversion, scholastic + co-scholastic aggregation).
  * Report card PDF generation engine with school crest, remarks, and download options.
* **Exit Conditions:**
  * Marks calculations independently verified against CBSE sample mark sheets.
  * PDF generation executes reliably in < 2 seconds per student.

---

### Phase 6: Testing, Security Hardening & Performance Optimization
* **Estimated Duration:** 7 Days
* **Goals:** Comprehensive security penetration testing, RLS boundary verification, load testing, and accessibility auditing.
* **Dependencies:** Phase 5 completion.
* **Deliverables:**
  * Automated Playwright E2E test suite covering all critical user journeys.
  * Security audit report confirming zero multi-tenant leaks.
  * Lighthouse accessibility and performance score >= 90.
* **Exit Conditions:** Zero critical security advisories in Supabase Advisor and clean CI pipeline.

---

### Phase 7: Deployment, Pilot Launch & Production Readiness
* **Estimated Duration:** 5 Days
* **Goals:** Deploy to Vercel production, configure custom domain with SSL, onboard pilot CBSE school (500–1,000 students), and establish operational runbooks.
* **Dependencies:** Phase 6 completion.
* **Deliverables:**
  * Production Vercel deployment with edge environment variables.
  * Supabase production branch with daily backup automation.
  * User onboarding guides and admin manual.
* **Exit Conditions:** Successful live sign-in and attendance recording by pilot school staff.

---

## 2. Google Stitch UI Screen Generation Plan

When Google Stitch OAuth credentials are authenticated, the following screens will be generated in priority sequence:

| Priority | Screen Name | Role | Core Layout & Features |
|---|---|---|---|
| **P1** | **Principal Executive Dashboard** | Principal | Metrics ribbon (Attendance %, Fees %, Faculty Count), live announcements, school alert feed. |
| **P2** | **Teacher Class Attendance Register** | Teacher | Section selector, date picker, quick roll-call toggle buttons, submit button with confirmation modal. |
| **P3** | **Teacher Marks Entry Sheet** | Teacher | Tabular marks input grid, max marks banner, autosave indicator, draft vs. submit action bar. |
| **P4** | **Student & Guardian Portal** | Parent / Student | Child switcher tab, attendance calendar gauge, terminal exam report card preview, notice board. |
| **P5** | **Admin School Configuration & Session Setup** | Admin | Academic year management form, class/section tree, staff assignment matrix. |
| **P6** | **CBSE Standard Report Card Template** | All | Printable PDF-ready layout with school crest, scholastic breakdown, co-scholastic grades, attendance, and signatures. |

---

## 3. Git Branching & Release Strategy (ADR 5 Synthesis)

To guarantee release stability, Acadexa follows a **Trunk-Based / Protected Branch Workflow**:
* `main`: Strictly protected production branch. Direct pushes blocked. Automated deployment to Vercel Production.
* `develop`: Integration branch for completed features.
* `feature/<phase>-<module>`: Ephemeral development branches (e.g., `feature/phase1-auth`).
* Conventional Commits enforced (`feat:`, `fix:`, `docs:`, `chore:`, `test:`).

---

## 4. Testing & Quality Assurance Strategy (ADR 6 Synthesis)

* **Unit Testing (Vitest):** Core mathematical and business calculations:
  * CBSE 9-point and 8-point grading scale conversions.
  * Internal assessment vs. theory marks weightage aggregation.
  * Student attendance percentage and shortfall detection.
* **Integration Testing (Vitest + Supabase Local/Mock):**
  * Server Action authorization and Zod schema parsing.
  * Multi-tenant RLS isolation validation (confirming a query for School A cannot read School B data).
* **End-to-End Testing (Playwright):**
  * Critical user journeys: Login, Class Teacher attendance submission, Marks entry, Report card generation.
