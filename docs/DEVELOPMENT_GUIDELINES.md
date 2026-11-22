# Acadexa — Engineering Guidelines & Coding Standards

**Project:** Acadexa  
**Document Version:** 1.0.0-PROD-PHASE0  
**Language Standard:** TypeScript 5.x (Strict Mode)  
**Framework:** Next.js 15 (App Router) + React 19 + Tailwind CSS

---

## 1. Directory & File Naming Conventions

* **Directories:** `kebab-case` (e.g., `app/(dashboard)/student-management/components/`)
* **React Components:** `PascalCase.tsx` (e.g., `AttendanceGrid.tsx`, `StudentCard.tsx`)
* **Utilities & Hooks:** `camelCase.ts` (e.g., `useTenantContext.ts`, `calculateCbseGrade.ts`)
* **Server Actions:** `kebab-case.actions.ts` (e.g., `attendance.actions.ts`)
* **Zod Schemas:** `kebab-case.schema.ts` (e.g., `student.schema.ts`)
* **Database Migrations:** `<timestamp>_<snake_case_description>.sql`

---

## 2. TypeScript & React Standards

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

## 3. Supabase Client Usage

* **Server Components & Server Actions:** Always use `@supabase/ssr` with Next.js cookie handling:
  ```typescript
  import { createServerClient } from '@/lib/supabase/server';
  const supabase = await createServerClient();
  ```
* **Browser Components:** Use the singleton browser client:
  ```typescript
  import { createBrowserClient } from '@/lib/supabase/client';
  const supabase = createBrowserClient();
  ```
* **Service Role Client:** Strictly restricted to background cron jobs or administrative provisioning scripts running in isolated server contexts. **Never** expose the service role key to the browser.

---

## 4. Mutation & Validation Standards

Every mutation must pass through a 3-step validation pipeline:
1. **Authentication Check:** Confirm session exists.
2. **Tenant Membership Check:** Confirm user has active membership in the target `school_id`.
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

## 5. Security & Secret Hygiene

1. **Zero Secret Exposure:** Never log, echo, or hardcode API keys, tokens, or passwords.
2. **Environment Variables:**
   * `NEXT_PUBLIC_*`: Reserved strictly for non-sensitive public configuration (e.g., `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
   * Private variables: Stored in `.env.local` (never committed) and Vercel Project Settings.
3. **SQL Injection Defense:** All database queries must use Supabase SDK parameterized query builders or parameterized RPC calls. Never concatenate raw SQL strings.

---

## 6. Git & Code Review Rules

* **Commit Format:** Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `test:`).
* **PR Requirements:**
  * Clean `tsc --noEmit` typecheck.
  * Clean `npm run lint` check.
  * All Vitest unit tests passing.
  * Documentation updated if data models or user workflows change.
