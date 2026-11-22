# Acadexa — System Architecture Specification

**Project:** Acadexa  
**Document Version:** 1.0.0-PROD-PHASE0  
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

## 2. Multi-Tenancy Architecture (Foundational Security)

### 2.1 Multi-Tenancy Model: Shared Database, Shared Process, Isolated Rows
Acadexa implements **Row-Level Multi-Tenancy** backed by PostgreSQL Row Level Security (RLS). This model provides:
* **Cost Efficiency:** A single unified database instance hosts all schools, reducing operational overhead.
* **Instant Provisioning:** Onboarding a new school requires only an insert into `schools` without deploying schemas or running DDL migrations.
* **Airtight Isolation:** The PostgreSQL kernel enforces tenant boundaries on every SELECT, INSERT, UPDATE, and DELETE statement.

### 2.2 Tenant Identity & Context Resolution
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
   * If a user belongs to multiple schools (e.g., a teacher teaching at two sister branches), the application forces an explicit tenant selection before granting access to dashboard routes.
3. **Database-Level Tenant Guard (`auth.school_id()`):**
   A PostgreSQL helper function inspects the session context:
   ```sql
   CREATE OR REPLACE FUNCTION auth.current_school_id() 
   RETURNS UUID AS $$
     SELECT NULLIF(current_setting('request.jwt.claims', true)::jsonb ->> 'school_id', '')::uuid;
   $$ LANGUAGE sql STABLE;
   ```
4. **Mandatory Tenant Foreign Key:** Every application table containing tenant-scoped data incorporates a mandatory `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`.

---

## 3. Frontend Architecture

### 3.1 Next.js 15 App Router & React 19
* **React Server Components (RSC) by Default:** All page layouts and data-heavy views render on the server. Server components directly query Supabase via the server client without shipping query libraries or raw data transformations to client bundles.
* **Client Component Boundaries (`'use client'`):** Client components are strictly reserved for interactive leaves: form inputs, modals, tabular filters, and interactive charts.
* **Server Actions for Mutations:** Mutations utilize Next.js Server Actions with comprehensive `zod` schema parsing:
  ```typescript
  // Pattern: Action validates, verifies tenant, mutates, and revalidates path
  export async function recordStudentAttendance(input: AttendanceSchema) {
    'use server';
    const tenant = await getValidatedTenantContext();
    const validated = AttendanceSchema.parse(input);
    return await attendanceService.record(tenant.schoolId, validated);
  }
  ```

### 3.2 Styling & Design Tokens
* **Tailwind CSS v3 / v4:** Utility-first styling configured with design tokens specified in [`docs/UI_DESIGN_SYSTEM.md`](file:///e:/SAAS/nexora/docs/UI_DESIGN_SYSTEM.md).
* **Headless Component Primitives:** Built on accessible Radix UI primitives (`@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, etc.) ensuring full keyboard accessibility and screen-reader compliance.
* **Lucide React:** Lightweight, modern iconography.

---

## 4. Backend & Database Architecture

### 4.1 Supabase Integration
* **Data Access via `@supabase/ssr`:** Handles server-side cookie management, token refresh, and authenticated Supabase client initialization across Server Components, Server Actions, and Route Handlers.
* **No Direct Client-to-DB Bypass for Business Logic:** While Supabase enables direct client queries with RLS, critical business operations (marks publishing, attendance closing, report card compilation) execute exclusively through server-side Server Actions or PostgreSQL stored procedures to guarantee transactional consistency.

### 4.2 Database Design Standards
* **Primary Keys:** UUIDv4 generated via `gen_random_uuid()` to prevent enumeration attacks.
* **Audit Timestamps:** Every table contains `created_at TIMESTAMPTZ DEFAULT now()` and `updated_at TIMESTAMPTZ DEFAULT now()`.
* **Foreign Keys & Cascades:** Explicit referential constraints with `ON DELETE RESTRICT` for master records (schools, academic years, classes) and `ON DELETE CASCADE` for ephemeral child rows (audit details, session caches).
* **Indexing Strategy:** Composite indexes on `(school_id, ...)` across all high-frequency lookups:
  ```sql
  CREATE INDEX idx_students_school_class ON students(school_id, class_id, is_active);
  CREATE INDEX idx_attendance_school_date ON student_attendance(school_id, date);
  ```

---

## 5. Storage & Asset Management

* **Supabase Storage Buckets:**
  * `school-assets` (Public Read): School logos, badges, and public circular attachments.
  * `student-documents` (Private Read with RLS): Identity certificates, transfer certificates.
  * `generated-report-cards` (Private Read with RLS): Compiled terminal and annual report card PDF documents.
* **Access Control:** Storage buckets enforce RLS ensuring users can only read objects prefixed with their authorized `school_id`.

---

## 6. Testing, CI/CD & Deployment

* **Local Development:** Next.js dev server connected to Supabase remote dev project `zrqvyallhhigjvqaeqwt`.
* **Automated Unit Testing:** `Vitest` for business logic (CBSE grading calculation, attendance percentage aggregators).
* **End-to-End Testing:** `Playwright` for role-based authentication flows and tenant boundary security tests.
* **Continuous Integration:** GitHub Actions triggering on pull requests into `develop` and `main`:
  1. Linting & Formatting (`eslint`, `prettier`).
  2. Type Verification (`tsc --noEmit`).
  3. Vitest Test Suite Execution.
* **Production Hosting:** Vercel Pro with automatic branch previews and edge routing.
