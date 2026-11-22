# Acadexa — Roles & Permissions Matrix

**Project:** Acadexa  
**Document Version:** 1.0.0-PROD-PHASE0  
**Security Standard:** Multi-Tenant Role-Based Access Control (RBAC) + Row Level Security (RLS)

---

## 1. Security Architecture Principles

1. **Frontend is Never the Security Boundary:** Navigation guards and hidden UI buttons are convenience features for user experience only. Every single request is authenticated and authorized at the API layer and enforced at the PostgreSQL database layer via Supabase Row Level Security (RLS).
2. **Tenant Isolation is Inviolable:** Every query must resolve the authenticated user's `school_id`. No user—regardless of role—can access, query, or mutate records outside their affiliated school.
3. **Principle of Least Privilege:** Users receive strictly the permissions necessary to fulfill their institutional role.

---

## 2. Role Definitions

* **1. Principal (`principal`):** Executive academic authority. School-wide read access, policy approval, notice publication, and result authorization.
* **2. School Administrator (`admin`):** Institutional operations. Full management of school data, academic years, enrollments, staff rosters, and timetables within their school.
* **3. Teacher (`teacher`):** Classroom instructional authority. Read/write access restricted to assigned classes, sections, and subjects.
* **4. Student (`student`):** Primary learner. Read-only access strictly restricted to own academic records, notices, and timetables.
* **5. Parent/Guardian (`parent`):** Legal guardian. Read-only access strictly restricted to linked children's attendance, marks, and school notices.

---

## 3. Comprehensive Permissions Matrix

The matrix defines CRUD + Approval + Export privileges across all 15 MVP modules.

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

---

## 4. Special Access Rules & Boundary Enforcement

### A. Multi-Child Parent Access
* A parent account may be linked to one, two, or more children within the same school or across different schools.
* Database query enforcement:
  ```sql
  -- Guardian RLS policy for student data access
  EXISTS (
    SELECT 1 FROM student_guardians sg
    WHERE sg.student_id = students.id
      AND sg.guardian_profile_id = auth.uid()
      AND sg.school_id = current_setting('app.current_school_id')::uuid
  )
  ```
* UI presentation: Parent dashboard provides a persistent child-switching selector, maintaining distinct academic contexts.

### B. Teacher Scope Restriction
* Teachers are NOT permitted to view other teachers' marks drafts or unassigned classes.
* Subject marks entry query enforcement:
  ```sql
  -- Teacher RLS policy for marks entry
  EXISTS (
    SELECT 1 FROM subject_assignments sa
    WHERE sa.section_id = exam_schedules.section_id
      AND sa.subject_id = exam_schedules.subject_id
      AND sa.teacher_profile_id = auth.uid()
  )
  ```

### C. Student Record Isolation
* Students cannot view other students' attendance records, marks, or report cards.
* Enforced by filtering `student_enrollments.student_id` directly against the student's authenticated `profile_id`.

### D. Result Publication Gate
* Teachers enter marks in `draft` status.
* When marks entry is finalized, the Class Teacher submits for review (`submitted`).
* The Principal or School Administrator verifies and executes `publish_results()`.
* Students and Parents are prevented via RLS from reading marks records where `status != 'published'`.

---

## 5. Implementation Across Architecture Layers

```mermaid
flowchart TD
    A["User Request with JWT"] --> B["Layer 1: Next.js Middleware"]
    B -->|"Validates Session & Role Route"| C["Layer 2: Server Actions / Route Handlers"]
    C -->|"Validates Tenant Context & Zod Schema"| D["Layer 3: Supabase Client (RLS)"]
    D -->|"Enforces school_id = auth.school_id()"| E["PostgreSQL Engine"]
    E -->|"Returns Authorized Dataset"| C
    C -->|"Transfers Clean DTO"| F["Client UI Component"]
```
