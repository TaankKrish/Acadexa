# Acadexa — System Architecture Specification

**Project:** Acadexa  
**Document Version:** 1.1.0-CONSOLIDATED  
**Status:** APPROVED FOR PLANNING  
**Architecture Classification:** Cloud-Native Multi-Tenant B2B SaaS

---

## 1. High-Level Architecture Overview

Acadexa is engineered as a secure, high-performance, multi-tenant SaaS application designed to scale across thousands of Indian CBSE schools. The system leverages Next.js 15 App Router on the frontend/BFF (Backend-for-Frontend) layer and Supabase (PostgreSQL 16, Supabase Auth, Row Level Security, and Storage) on the data layer, deployed globally on Vercel.

```mermaid
flowchart TB
    subgraph Client Layer ["Client Tier (Browser & PWA)"]
        PrincipalUI["Principal Dashboard"]
        AdminUI["Admin Console"]
        TeacherUI["Teacher Portal"]
        StudentUI["Student Portal"]
        ParentUI["Parent Portal"]
    end

    subgraph Edge Layer ["Vercel Edge Network"]
        MW["Next.js Middleware (Tenant & Auth Guard)"]
        EdgeCache["Static Assets & Image Optimization"]
    end

    subgraph App Layer ["Next.js 15 App Router (Node.js Serverless)"]
        RSC["React Server Components (Data Fetching)"]
        ServerActions["Server Actions (Zod Mutation Handlers)"]
        RouteHandlers["API Route Handlers (Export & PDF Streaming)"]
    end

    subgraph Backend Layer ["Supabase Cloud (PaaS)"]
        AuthService["Supabase Auth (JWT & Sessions)"]
        PostgresDB[("PostgreSQL 16 Engine with RLS")]
        StorageService["Supabase Storage (PDFs & Media)"]
        RealtimeEngine["Supabase Realtime (Live Attendance)"]
    end

    ClientLayer --> MW
    MW --> RSC
    RSC --> PostgresDB
    ServerActions --> PostgresDB
    ServerActions --> AuthService
    RouteHandlers --> StorageService
```

---

## 2. Core Architecture Decisions (ADR Synthesis)

The technical foundations of Acadexa are governed by key architectural choices evaluated against alternatives:

### ADR 1: Next.js 15 App Router, React 19 & React Server Components
* **Decision:** We adopt Next.js 15 with App Router, React 19, and TypeScript. All page layouts and data queries execute on the server via React Server Components (RSC), while client components (`'use client'`) are strictly reserved for interactive leaves. Mutations execute exclusively via Server Actions with Zod validation.
* **Why not Vite SPA or Remix:** SPAs expose database credentials or require maintaining a separate API backend; Next.js App Router provides unified full-stack type safety, minimal client JS bundles, and immediate Vercel edge deployment.

### ADR 2: Supabase as Unified Backend-as-a-Service
* **Decision:** We use Supabase (PostgreSQL 16, Supabase Auth, Row Level Security, and Storage) as the primary backend.
* **Why not custom Express/Fastify or Firebase:** Custom backends add massive maintenance and boilerplate overhead; Firebase NoSQL is fundamentally unsuitable for complex relational school hierarchies, CBSE marks aggregation, and relational integrity.

### ADR 3: Row-Level Multi-Tenancy with Mandatory PostgreSQL RLS
* **Decision:** Every tenant-scoped table contains `school_id UUID NOT NULL REFERENCES schools(id)`. RLS is activated on 100% of tenant tables. The database engine enforces data boundaries via `auth.current_school_id()`.
* **Why not Database-per-Tenant or Schema-per-Tenant:** Database-per-tenant is cost-prohibitive across 1,000+ schools; schema-per-tenant creates migration nightmares. RLS provides mathematical isolation in a shared database.

### ADR 4: Decoupled User Identity & Institutional Memberships
* **Decision:** User identity (`profiles` tied 1:1 to `auth.users.id`) is completely decoupled from school affiliations (`school_memberships`). If a user has multiple roles or belongs to multiple schools, an interactive tenant switcher establishes the active context.
* **Why not hardcoding roles in user metadata:** Fails when a user teaches at School A and is a parent at School B.

---

## 3. Multi-Tenancy Architecture (Foundational Security)

### 3.1 Multi-Tenancy Model: Shared Database, Shared Process, Isolated Rows
Acadexa implements **Row-Level Multi-Tenancy** backed by PostgreSQL Row Level Security (RLS). This model provides:
* **Cost Efficiency:** A single unified database instance hosts all schools, reducing operational overhead.
* **Instant Provisioning:** Onboarding a new school requires only an insert into `schools` without deploying schemas or running DDL migrations.
* **Airtight Isolation:** The PostgreSQL kernel enforces tenant boundaries on every SELECT, INSERT, UPDATE, and DELETE statement.

### 3.2 Tenant Identity & Context Resolution
1. **User Profile & Memberships:** Every user profile has one or more records in `school_memberships`:
   ```sql
   school_memberships (
       id UUID PRIMARY KEY,
       profile_id UUID REFERENCES profiles(id),
       school_id UUID REFERENCES schools(id),
       role user_role_enum NOT NULL,
       is_active BOOLEAN DEFAULT true
   )
   ```
2. **Session Context Binding:**
   * Upon login, Next.js Middleware reads the user's active `school_id` from a secure, HTTP-only cookie or custom JWT claims.
   * If a user belongs to multiple schools, the application forces an explicit tenant selection before granting access to dashboard routes.
3. **Database-Level Tenant Guard (`auth.current_school_id()`):**
   A PostgreSQL helper function inspects the session context:
   ```sql
   CREATE OR REPLACE FUNCTION auth.current_school_id() 
   RETURNS UUID AS $$
     SELECT NULLIF(current_setting('request.jwt.claims', true)::jsonb ->> 'school_id', '')::uuid;
   $$ LANGUAGE sql STABLE;
   ```
4. **Mandatory Tenant Foreign Key:** Every application table containing tenant-scoped data incorporates a mandatory `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`.

---

## 4. Roles & Permissions (Access Control Architecture)

### 4.1 Security Principles
1. **Frontend is Never the Security Boundary:** Navigation guards and hidden UI buttons are convenience features for user experience only. Every single request is authenticated and authorized at the API layer and enforced at the PostgreSQL database layer via Supabase Row Level Security (RLS).
2. **Tenant Isolation is Inviolable:** Every query must resolve the authenticated user's `school_id`. No user—regardless of role—can access, query, or mutate records outside their affiliated school.
3. **Principle of Least Privilege:** Users receive strictly the permissions necessary to fulfill their institutional role.

### 4.2 Comprehensive Permissions Matrix

The matrix defines CRUD + Approval + Export privileges across all 15 MVP modules:

| Module | Principal | School Administrator | Teacher | Student | Parent / Guardian |
|---|:---:|:---:|:---:|:---:|:---:|
| **1. Auth & Profiles** | View All, Edit Own | Manage School Users | View/Edit Own | View/Edit Own | View/Edit Own |
| **2. School Config** | View All, Edit Profile | Full Config Access | View Public Info | View Public Info | View Public Info |
| **3. Academic Years** | View All | Create, Edit, Activate | View Current/Past | View Current | View Current |
| **4. Classes & Sections** | View All | Full CRUD | View Assigned | View Enrolled | View Children's |
| **5. Subjects** | View All | Full CRUD, Assign | View Assigned | View Enrolled | View Children's |
| **6. Student Directory** | View All, Export | Full CRUD, Import/Export | View Assigned Classes | View Own Profile | View Children's Profile |
| **7. Teacher Directory** | View All, Export | Full CRUD | View Faculty List | View Assigned Teachers | View Children's Teachers |
| **8. Dashboards** | School-Wide Exec View | Operations Overview | Class & Grading View | Personal Learner View | Multi-Child Guardian View |
| **9. Student Attendance** | View All, Approve Edits | View/Override All | Mark Assigned Classes | View Own Attendance | View Children's Attendance |
| **10. Teacher Attendance** | View All, Approve Leave | Full CRUD | View Own Attendance | No Access | No Access |
| **11. Notices** | Create, Publish, Delete | Create, Publish, Delete | Create Class Notices | View Targeted | View Targeted |
| **12. Examinations** | View All, Approve Schedule | Full CRUD Schedule | View Relevant Schedules | View Enrolled Exams | View Children's Exams |
| **13. Marks Entry** | View All, Unlock Sheets | View All, Unlock Sheets | Enter/Edit Assigned | No Access | No Access |
| **14. Result Calculation** | View, Run, Authorize | View, Run Calculations | View Assigned Classes | View Published Results | View Published Results |
| **15. Report Cards** | Approve Release, Export | Generate, Export | Generate Drafts | View/Download Released | View/Download Released |

**Legend:**
* **Full CRUD:** Create, Read, Update, Delete within tenant scope.
* **Assigned:** Restricted to classes, sections, or subjects explicitly allocated in timetable records.
* **Children's:** Restricted to students linked in `student_guardians` junction table.
* **Released / Published:** Visible only after status changes from `draft` / `review` to `published`.

### 4.3 Boundary Enforcement Special Cases

* **Multi-Child Parent Access:** Parents can have multiple children across classes. Enforced via `student_guardians`:
  ```sql
  EXISTS (
    SELECT 1 FROM student_guardians sg
    WHERE sg.student_id = students.id
      AND sg.guardian_profile_id = auth.uid()
      AND sg.school_id = auth.current_school_id()
  )
  ```
* **Teacher Scope Restriction:** Teachers cannot view other teachers' draft marks or unassigned sections. Enforced via `subject_assignments`:
  ```sql
  EXISTS (
    SELECT 1 FROM subject_assignments sa
    WHERE sa.section_id = exam_schedules.section_id
      AND sa.subject_id = exam_schedules.subject_id
      AND sa.teacher_id = (SELECT id FROM teachers WHERE profile_id = auth.uid())
  )
  ```
* **Result Publication Gate:** Marks remain invisible to Students and Parents until status transitions to `'published'`.

---

## 5. Storage & Asset Management

* **Supabase Storage Buckets:**
  * `school-assets` (Public Read): School crests, banners, and public circular attachments.
  * `student-documents` (Private Read with RLS): Identity certificates, transfer certificates.
  * `generated-report-cards` (Private Read with RLS): Compiled terminal and annual report card PDF documents.
* **Access Control:** Storage buckets enforce RLS ensuring users can only read objects prefixed with their authorized `school_id`.

---

## 6. Deployment & Edge Architecture

* **Hosting:** Vercel Pro with automatic branch preview deployments.
* **Database & BaaS:** Supabase Cloud (PostgreSQL 16, Supavisor connection pooling).
* **CI/CD:** GitHub Actions validating linting (`eslint`), types (`tsc --noEmit`), and unit tests (`vitest`) before merges into `develop` or `main`.
