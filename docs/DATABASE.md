# Acadexa — Database Architecture & Schema Specification

**Project:** Acadexa  
**Document Version:** 1.1.0-CONSOLIDATED  
**Status:** ARCHITECTURAL SPECIFICATION (PLANNING ONLY)  
**Database Target:** PostgreSQL 16 (Supabase)  
**Security Standard:** Mandatory Row Level Security (RLS) on 100% of Tenant Tables  
**Note:** *This is an architectural planning specification. No tables or migrations are to be created in the database during Phase 0.*

---

## 1. Schema Design Philosophy

1. **Strict Multi-Tenancy:** Every tenant-scoped entity contains an explicit `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`.
2. **UUID Primary Keys:** All tables utilize `UUID` primary keys with `DEFAULT gen_random_uuid()`.
3. **Audit Trails:** All entities include `created_at TIMESTAMPTZ DEFAULT now()` and `updated_at TIMESTAMPTZ DEFAULT now()`.
4. **Academic Year Scoping:** Academic transactions (enrollments, attendance, marks, examinations) are strictly foreign-keyed to an `academic_year_id` to preserve historical integrity.
5. **Separation of Authentication & Identity:** `auth.users` holds authentication credentials; `profiles` and `school_memberships` manage domain data and authorization.

---

## 2. Entity Relationship Overview

```mermaid
erDiagram
    schools ||--o{ school_memberships : has
    schools ||--o{ academic_years : defines
    schools ||--o{ classes : organizes
    schools ||--o{ subjects : offers
    schools ||--o{ teachers : employs
    schools ||--o{ students : enrolls
    schools ||--o{ announcements : publishes

    profiles ||--o{ school_memberships : holds
    profiles ||--o{ teachers : "links to"
    profiles ||--o{ students : "links to"
    profiles ||--o{ student_guardians : "acts as guardian in"

    academic_years ||--o{ classes : contains
    classes ||--o{ sections : divides
    sections ||--o{ student_enrollments : assigns
    students ||--o{ student_enrollments : tracks
    students ||--o{ student_guardians : "linked to"

    teachers ||--o{ subject_assignments : teaches
    sections ||--o{ subject_assignments : scheduled_for
    subjects ||--o{ subject_assignments : includes

    sections ||--o{ student_attendance : records
    student_enrollments ||--o{ student_attendance : logs

    academic_years ||--o{ examinations : conducts
    examinations ||--o{ exam_schedules : schedules
    sections ||--o{ exam_schedules : applies_to
    subjects ||--o{ exam_schedules : tests
    exam_schedules ||--o{ marks : records
    student_enrollments ||--o{ marks : receives
```

---

## 3. Core Entities Specification

### 3.1 `schools` (Tenant Entity — Phase 1 Implemented)
* **Purpose:** Represents an independent school tenant on the platform.
* **Columns:**
  * `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `name TEXT NOT NULL`
  * `slug TEXT UNIQUE NOT NULL` (e.g., `delhi-public-school-rkp`)
  * `board TEXT NOT NULL DEFAULT 'CBSE'`
  * `timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata'`
  * `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`
  * `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`
* **Indexes:** `idx_schools_slug ON schools(slug)`
* **RLS Policies:**
  * `select_active_member_schools`: Authenticated users can only read schools where `is_active_school_member(id) = true`.
  * Public / Anon: Revoked all access.
  * Mutations: Prohibited to authenticated users; reserved for administrative provisioning.

---

### 3.2 `school_memberships` (Multi-Tenant Junction — Phase 1 Implemented)
* **Purpose:** Resolves an authenticated user's verified role and affiliation within one or more schools.
* **Columns:**
  * `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`
  * `user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`
  * `role TEXT NOT NULL CHECK (role IN ('principal', 'school_admin', 'teacher', 'student', 'parent'))`
  * `status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended'))`
  * `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`
  * `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`
* **Constraints:**
  * `school_memberships_user_school_unique UNIQUE (user_id, school_id)`
* **Indexes:**
  * `idx_memberships_user_id ON school_memberships(user_id)`
  * `idx_memberships_school_id ON school_memberships(school_id)`
  * `idx_memberships_user_status ON school_memberships(user_id, status)`
* **RLS Policies:**
  * `select_own_memberships`: Authenticated users can only read their own memberships (`user_id = auth.uid()`).
  * Mutations: Prohibited to authenticated users; prevents self-enrollment or role self-escalation.
* **RLS Helper Functions:**
  * `is_active_school_member(lookup_school_id UUID) RETURNS BOOLEAN`: Evaluates whether `auth.uid()` has an `active` membership in `lookup_school_id` (`SECURITY DEFINER`, fixed `search_path = public, auth, pg_temp`).
  * `has_school_role(lookup_school_id UUID, allowed_roles TEXT[]) RETURNS BOOLEAN`: Evaluates whether `auth.uid()` holds one of `allowed_roles` in `lookup_school_id` with `status = 'active'`.

---

### 3.3 `profiles` (User Profile Metadata — Future Extension)
* **Purpose:** Global profile details (avatar, display preferences) mapped 1:1 with Supabase `auth.users`.
* **Columns:**
  * `id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
  * `full_name TEXT NOT NULL`
  * `email TEXT UNIQUE NOT NULL`
  * `phone TEXT`
  * `avatar_url TEXT`
  * `created_at TIMESTAMPTZ DEFAULT now()`
  * `updated_at TIMESTAMPTZ DEFAULT now()`

---

### 3.4 `academic_years`
* **Purpose:** Defines institutional academic cycles (e.g., "2026–2027").
* **Columns:**
  * `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`
  * `name TEXT NOT NULL` (e.g., `"2026-2027"`)
  * `start_date DATE NOT NULL`
  * `end_date DATE NOT NULL`
  * `is_current BOOLEAN DEFAULT false`
  * `created_at TIMESTAMPTZ DEFAULT now()`
* **Constraints:**
  * `CHECK (end_date > start_date)`
  * `UNIQUE (school_id, name)`
* **Partial Unique Index:** Exactly one `is_current = true` per school:
  `CREATE UNIQUE INDEX idx_current_academic_year ON academic_years(school_id) WHERE is_current = true;`

---

### 3.5 `classes` & `sections`
* **Purpose:** Educational structure hierarchy.
* **`classes` Columns:**
  * `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`
  * `name TEXT NOT NULL` (e.g., `"Class 10"`, `"Class 1"`, `"UKG"`)
  * `display_order INT NOT NULL`
  * `created_at TIMESTAMPTZ DEFAULT now()`
* **`sections` Columns:**
  * `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`
  * `class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE`
  * `name TEXT NOT NULL` (e.g., `"A"`, `"B"`, `"Rose"`)
  * `class_teacher_id UUID REFERENCES teachers(id) ON DELETE SET NULL`
  * `created_at TIMESTAMPTZ DEFAULT now()`
* **Constraints:** `UNIQUE (class_id, name)`

---

### 3.6 `teachers`
* **Purpose:** Faculty records within a school.
* **Columns:**
  * `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`
  * `profile_id UUID REFERENCES profiles(id) ON DELETE SET NULL`
  * `employee_code TEXT NOT NULL`
  * `designation TEXT NOT NULL` (e.g., `"TGT Mathematics"`)
  * `qualification TEXT`
  * `joining_date DATE NOT NULL`
  * `is_active BOOLEAN DEFAULT true`
  * `created_at TIMESTAMPTZ DEFAULT now()`
* **Constraints:** `UNIQUE (school_id, employee_code)`

---

### 3.7 `subjects` & `subject_assignments`
* **Purpose:** Academic subject catalog and teacher assignment per section.
* **`subjects` Columns:**
  * `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`
  * `name TEXT NOT NULL` (e.g., `"Mathematics"`, `"Science"`)
  * `code TEXT NOT NULL` (e.g., `"041"`, `"086"`)
  * `type TEXT DEFAULT 'scholastic'` (`'scholastic'`, `'co_scholastic'`)
* **`subject_assignments` Columns:**
  * `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`
  * `section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE`
  * `subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE`
  * `teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE`
* **Constraints:** `UNIQUE (section_id, subject_id, teacher_id)`

---

### 3.8 `students` & `student_enrollments`
* **Purpose:** Permanent student records decoupled from session-specific enrollments.
* **`students` Columns:**
  * `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`
  * `profile_id UUID REFERENCES profiles(id) ON DELETE SET NULL`
  * `admission_number TEXT NOT NULL`
  * `admission_date DATE NOT NULL`
  * `first_name TEXT NOT NULL`
  * `last_name TEXT NOT NULL`
  * `date_of_birth DATE NOT NULL`
  * `gender TEXT NOT NULL` (`'male'`, `'female'`, `'other'`)
  * `blood_group TEXT`
  * `address TEXT`
  * `is_active BOOLEAN DEFAULT true`
* **`student_enrollments` Columns:**
  * `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`
  * `student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE`
  * `academic_year_id UUID NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT`
  * `section_id UUID NOT NULL REFERENCES sections(id) ON DELETE RESTRICT`
  * `roll_number INT NOT NULL`
  * `enrollment_status TEXT DEFAULT 'active'` (`'active'`, `'transferred'`, `'passed_out'`)
* **Constraints:**
  * `UNIQUE (school_id, admission_number)` in `students`
  * `UNIQUE (student_id, academic_year_id)` in `student_enrollments`
  * `UNIQUE (section_id, roll_number, academic_year_id)` in `student_enrollments`

---

### 3.9 `student_guardians` (Multi-Child Support)
* **Purpose:** Junction linking one or more guardians/parents to students.
* **Columns:**
  * `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`
  * `student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE`
  * `guardian_profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
  * `relationship TEXT NOT NULL` (`'father'`, `'mother'`, `'guardian'`)
  * `is_primary_contact BOOLEAN DEFAULT false`
* **Constraints:** `UNIQUE (student_id, guardian_profile_id)`

---

### 3.10 `student_attendance`
* **Purpose:** Daily attendance roll-call records.
* **Columns:**
  * `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`
  * `enrollment_id UUID NOT NULL REFERENCES student_enrollments(id) ON DELETE CASCADE`
  * `date DATE NOT NULL`
  * `status attendance_status_enum NOT NULL` (`'present'`, `'absent'`, `'late'`, `'half_day'`, `'excused'`)
  * `remarks TEXT`
  * `recorded_by_profile_id UUID NOT NULL REFERENCES profiles(id)`
  * `created_at TIMESTAMPTZ DEFAULT now()`
* **Constraints:** `UNIQUE (enrollment_id, date)`
* **Indexes:** `CREATE INDEX idx_student_attendance_date ON student_attendance(school_id, date);`

---

### 3.11 `teacher_attendance`
* **Purpose:** Daily staff attendance monitoring.
* **Columns:**
  * `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`
  * `teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE`
  * `date DATE NOT NULL`
  * `status attendance_status_enum NOT NULL`
  * `remarks TEXT`
  * `recorded_by_profile_id UUID NOT NULL REFERENCES profiles(id)`
* **Constraints:** `UNIQUE (teacher_id, date)`

---

### 3.12 `examinations`, `exam_schedules`, & `marks`
* **Purpose:** Complete examination lifecycle and marks recording.
* **`examinations` Columns:**
  * `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`
  * `academic_year_id UUID NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT`
  * `name TEXT NOT NULL` (e.g., `"Periodic Assessment 1"`, `"Term 1 Half-Yearly"`, `"Annual Exam"`)
  * `term TEXT NOT NULL` (`'Term 1'`, `'Term 2'`)
* **`exam_schedules` Columns:**
  * `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`
  * `examination_id UUID NOT NULL REFERENCES examinations(id) ON DELETE CASCADE`
  * `section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE`
  * `subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE`
  * `exam_date DATE NOT NULL`
  * `max_marks NUMERIC(5,2) NOT NULL` (e.g., `80.00`)
  * `passing_marks NUMERIC(5,2) NOT NULL` (e.g., `26.40`)
  * `status TEXT DEFAULT 'scheduled'` (`'scheduled'`, `'completed'`, `'marks_submitted'`, `'published'`)
* **`marks` Columns:**
  * `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`
  * `exam_schedule_id UUID NOT NULL REFERENCES exam_schedules(id) ON DELETE CASCADE`
  * `enrollment_id UUID NOT NULL REFERENCES student_enrollments(id) ON DELETE CASCADE`
  * `marks_obtained NUMERIC(5,2)` (NULL if absent)
  * `is_absent BOOLEAN DEFAULT false`
  * `entered_by_teacher_id UUID NOT NULL REFERENCES teachers(id)`
  * `created_at TIMESTAMPTZ DEFAULT now()`
  * `updated_at TIMESTAMPTZ DEFAULT now()`
* **Constraints:**
  * `UNIQUE (exam_schedule_id, enrollment_id)`
  * `CHECK (marks_obtained >= 0)`

---

### 3.13 `announcements` & `announcement_audiences`
* **Purpose:** Official digital notices and circulars.
* **`announcements` Columns:**
  * `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE`
  * `author_profile_id UUID NOT NULL REFERENCES profiles(id)`
  * `title TEXT NOT NULL`
  * `content TEXT NOT NULL`
  * `attachment_url TEXT`
  * `published_at TIMESTAMPTZ DEFAULT now()`
  * `is_pinned BOOLEAN DEFAULT false`
* **`announcement_audiences` Columns:**
  * `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `announcement_id UUID NOT NULL REFERENCES announcements(id) ON DELETE CASCADE`
  * `target_role user_role_enum` (NULL means all roles)
  * `target_class_id UUID REFERENCES classes(id) ON DELETE CASCADE` (NULL means all classes)

---

## 4. Row Level Security (RLS) Policy Implementation Patterns

Every table containing `school_id` enables RLS and binds to `auth.current_school_id()`:

```sql
-- 1. Enable RLS
ALTER TABLE students ENABLE ROW LEVEL SECURITY;

-- 2. Tenant isolation base policy
CREATE POLICY tenant_isolation_policy ON students
FOR ALL
USING (school_id = auth.current_school_id())
WITH CHECK (school_id = auth.current_school_id());

-- 3. Guardian access policy for linked children
CREATE POLICY guardian_student_access_policy ON students
FOR SELECT
USING (
  school_id = auth.current_school_id()
  AND EXISTS (
    SELECT 1 FROM student_guardians sg
    WHERE sg.student_id = students.id
      AND sg.guardian_profile_id = auth.uid()
  )
);
```

---

## 5. Unresolved Modeling Decisions (Flagged for Phase 2)
* **Periodic Test Weightage Configuration:** Whether to store CBSE Term 1 / Term 2 weightage rules (e.g., 10% PT + 5% Notebook + 5% Subject Enrichment + 80% Final) in a normalized `exam_weightages` table or in a JSONB configuration field on `examinations`. Normalized schema is currently planned for clearer constraint enforcement.
