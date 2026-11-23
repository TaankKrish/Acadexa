# Acadexa — Technical Guidelines & Engineering Standards

**Project:** Acadexa  
**Document Version:** 1.1.0-CONSOLIDATED  
**Language Standard:** TypeScript 5.x (Strict Mode)  
**Framework:** Next.js 15 (App Router) + React 19 + Tailwind CSS + Supabase (PostgreSQL 16)

---

## 1. Directory & File Naming Conventions

* **Directories:** `kebab-case` (e.g., `app/(dashboard)/student-management/components/`)
* **React Components:** `PascalCase.tsx` (e.g., `AttendanceGrid.tsx`, `StudentCard.tsx`)
* **Utilities & Hooks:** `camelCase.ts` (e.g., `useTenantContext.ts`, `calculateCbseGrade.ts`)
* **Server Actions:** `kebab-case.actions.ts` (e.g., `attendance.actions.ts`)
* **Zod Schemas:** `kebab-case.schema.ts` (e.g., `student.schema.ts`)
* **Database Migrations:** `<timestamp>_<snake_case_description>.sql`

---

## 2. TypeScript & React 19 Standards

1. **Strict TypeScript:** No `any` types allowed. Use `unknown` with type narrowing or generic constraints.
2. **Component Declarations:** Functional components with typed props interface:
   ```typescript
   interface StudentCardProps {
     student: StudentSummary;
     onSelect?: (id: string) => void;
   }

   export function StudentCard({ student, onSelect }: StudentCardProps) {
     return (...);
   }
   ```
3. **Server vs. Client Boundaries:**
   * Favor **React Server Components (RSC)** for data fetching and static markup.
   * Add `'use client'` only when a component requires browser APIs, state (`useState`, `useReducer`), or event listeners.
   * Never import client-side components into server actions directly.

---

## 3. Supabase Client & SSR Session Integration

Acadexa implements official `@supabase/ssr` patterns for Next.js 15:

* **Browser Client (`src/lib/supabase/client.ts`):** Singleton client initialized via `createBrowserClient(url, anonKey)` for interactive Client Components.
* **Server Client (`src/lib/supabase/server.ts`):** Initialized via `createServerClient(url, anonKey, { cookies: { getAll, setAll } })` integrating with Next.js 15 async `cookies()` store. Used in Server Components, Server Actions, and Route Handlers.
* **Session Verification Helper (`src/lib/supabase/auth.ts`):** Uses `auth.getUser()` for trusted server-side identity verification. `getSession()` alone is strictly prohibited for authorization decisions.
* **Edge Middleware (`src/middleware.ts` & `src/lib/supabase/middleware.ts`):** 
  - Refreshes expiring Supabase Auth tokens on incoming requests.
  - Synchronizes refreshed cookies across request and response objects.
  - Intercepts unauthenticated navigation to protected paths (`/dashboard/*`) and issues HTTP 307 redirects to `/login`.
* **Service Role Client:** Strictly restricted to background cron jobs or administrative provisioning scripts running in isolated server contexts. **Never** expose the service role key to the browser.
* **Multi-Tenant Security Boundaries:** User identity (`auth.users`) is completely separate from school membership. Tenant context cannot be accepted from URL parameters or cookies without database verification (`src/lib/tenant/context.ts`).
* **Tenant Context Resolution (`getTenantContext` / `requireTenantContext`):**
  - Always uses server-verified `auth.getUser()`.
  - Queries active memberships with `status = 'active'` directly from Supabase with RLS.
  - Advisory selection cookie `acadexa_active_school` (HttpOnly, SameSite=Lax, Secure in production).
  - Automatically falls back to a verified active membership if cookie is invalid, expired, or references an inaccessible school.
  - Centralized role verification via `requireSchoolRole(['principal', 'school_admin'])`.

---

## 4. Mutation & Validation Standards

Every mutation must pass through a 3-step validation pipeline:
1. **Authentication Check:** Confirm session exists.
2. **Tenant Membership Check:** Confirm user has active membership in target `school_id`.
3. **Zod Schema Parsing:**
   ```typescript
   export async function createStudentAction(rawInput: unknown) {
     'use server';
     const session = await requireAuthSession();
     const validated = CreateStudentSchema.parse(rawInput);
     await verifyTenantRole(session.user.id, validated.schoolId, ['admin', 'principal']);
     return await studentService.create(validated);
   }
   ```

---

## 5. UI Design System & Component Guidelines

### 5.1 Color System & Semantic Tokens
* **Brand Primary (Oxford Navy):** `#0F172A` (`slate-950`) — Sidebar navigation, brand headers.
* **Brand Accent (Academic Indigo):** `#2563EB` (`blue-600`) — Action buttons, active tabs, focus rings.
* **Neutral Surface (Base):** `#FFFFFF` (`white`) — Cards, table bodies, modal surfaces.
* **Neutral Background (Canvas):** `#F8FAFC` (`slate-50`) — Viewport canvas.
* **Neutral Border:** `#E2E8F0` (`slate-200`) — Dividers, input borders.
* **Success Accent (Present):** `#10B981` (`emerald-500`) — Present attendance, passing grades.
* **Warning Accent (Late / Draft):** `#F59E0B` (`amber-500`) — Late attendance, unsubmitted marks.
* **Danger Accent (Absent / Destructive):** `#EF4444` (`rose-500`) — Absent marks, errors.
* **Info Accent (Notice):** `#06B6D4` (`cyan-500`) — Circulars, calendar tags.

### 5.2 Typography Hierarchy
* **Primary Font:** `Inter`, `system-ui`, `sans-serif`
* **Heading Font:** `Plus Jakarta Sans` or `Inter` (Font-weight: 600 Semi-Bold, 700 Bold)
* **Tabular Numbers:** OpenType `tabular-nums` (`font-mono` or `font-feature-settings: 'tnum'`) for marks grids and roll-call registers.

### 5.3 High-Density Component Patterns
* **Fast-Entry Attendance Register:** Default all students to 'Present' (Green). One-click toggles between Present, Absent, Late. Sticky top summary with real-time counters.
* **Marks Entry Grid:** Keyboard-accessible (`Tab` moves right, `Enter` moves down). Immediate inline boundary validation against maximum marks.

---

## 6. Workstation & Environment Reference

Useful diagnostic findings from the Phase 0 environment audit:
* **Node.js LTS:** `v22.13.1` (Clean Node.js 22 line; full ESM and Web API support).
* **npm:** `10.9.2`. On Windows PowerShell, if `npm.ps1` triggers `PSSecurityException`, use `cmd.exe /c "npm.cmd <args>"` or run `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`.
* **Git:** `2.47.0.windows.1`. Remote origin verified: `https://github.com/TaankKrish/Acadexa.git`.
* **Supabase Project:** Connected development project `zrqvyallhhigjvqaeqwt` (`https://zrqvyallhhigjvqaeqwt.supabase.co`).
* **Stitch MCP:** Toolset is loaded. Google API endpoints require an active Google OAuth2 token.

---

## 7. Security, Secret Hygiene & Commit Standards

1. **Zero Secret Exposure:** Never log, echo, or commit API keys, tokens, or passwords.
2. **Environment Variables:** `NEXT_PUBLIC_*` strictly reserved for non-sensitive public configuration. All secrets stay in `.env.local` (untracked).
3. **Commit Standard:** Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `test:`).
4. **Pull Requests:** Must pass `tsc --noEmit`, ESLint, and Vitest test suites.
