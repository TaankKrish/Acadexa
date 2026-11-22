# Acadexa — Product Requirements Document (PRD)

**Project:** Acadexa  
**Document Version:** 1.1.0-CONSOLIDATED  
**Status:** APPROVED FOR PLANNING  
**Target Market:** Private CBSE Schools in India (500–2,000 students per school)  
**Deployment Model:** B2B Multi-tenant SaaS

---

## 1. Product Overview

### 1.1 Product Vision
Acadexa is an enterprise-grade, multi-tenant School ERP SaaS engineered specifically for private Central Board of Secondary Education (CBSE) schools across India. Acadexa provides an intuitive, reliable, and real-time operating system for educational institutions—unifying school administration, academic tracking, student attendance, examination lifecycles, and guardian communication into a single, high-performance platform.

### 1.2 Problem Statement
Most Indian CBSE schools with 500–2,000 students struggle with one of three extremes:
1. **Outdated, fragmented legacy desktop software:** Local client-server software (often running on unbacked-up school office PCs) lacking cloud access, mobile responsiveness, and modern security.
2. **Bloated, generic international ERPs:** Over-complicated platforms not designed for CBSE terminology, grading scales, continuous assessment formats, and local academic calendar structures.
3. **Manual paperwork & Excel sprawl:** Attendance registers, terminal exam mark sheets, and parent notice circulars managed manually, leading to calculation discrepancies, administrative delays, and lost records.

### 1.3 Target Market & Intended Customers
* **Primary Segment:** Private un-aided and aided CBSE-affiliated schools in Tier 1, Tier 2, and Tier 3 Indian cities.
* **Enrollment Scale:** 500 to 2,000 enrolled students across Kindergarten through 12th Standard.
* **Key Stakeholders:** School Trusts, Management Boards, Principals, Headmistresses, Administrative Officers, Teaching Faculty, and Parents seeking transparent access to student progress.

### 1.4 Value Proposition
* **True Multi-Tenancy:** One unified codebase and backend hosting thousands of isolated schools with zero cross-tenant data leak risks.
* **CBSE-Native Workflows:** Out-of-the-box support for CBSE grading scales, Term 1/Term 2 examination structures, scholastic and co-scholastic assessment, and standardized report cards.
* **Instant Onboarding:** Administrators can configure academic sessions, classes, sections, and subjects in minutes.
* **Transparent Communication:** Official digital announcements, circulars, and instant student attendance tracking.

### 1.5 Competitive Positioning
Unlike generic ERPs, Acadexa emphasizes simplicity, speed, airtight multi-tenant Row Level Security (RLS), and tailored workflows that match the daily rhythm of an Indian school office.

---

## 2. User Roles & Personas

Acadexa serves five distinct user roles with strict boundary controls. Crucially, **user identity is decoupled from institutional school memberships** (Architecture Decision): a single authenticated user may belong to multiple schools or hold multiple roles (e.g., a teacher who is also a parent in the same school) without account duplication.

| Role | Persona & Responsibilities | Core Objectives |
|---|---|---|
| **1. Principal** | School Head & Academic Leader. Has comprehensive read and approval authority across all academic, administrative, and performance data. | Monitor school-wide metrics, review teacher and student attendance trends, approve final examination results, and publish school-wide circulars. |
| **2. School Administrator** | Operations Manager / Registrar / Office Staff. Handles tenant onboarding, operational data entry, user provisioning, and timetable/session setup. | Manage academic calendars, class/section structures, student enrollments, faculty profiles, and system settings for their specific school. |
| **3. Teacher** | Class Teacher and Subject Faculty. Interfaces daily with students. | Record daily student attendance, manage assigned subject curricula, enter examination marks, submit grades for review, and issue class notices. |
| **4. Student** | Primary Learner (Standard 1 through 12). | View personalized class schedules, track individual attendance percentages, view published examination marks, download report cards, and read school notices. |
| **5. Parent / Guardian** | Mother, Father, or Legal Guardian. Often manages multiple enrolled children. | Single-login dashboard displaying each linked child's attendance alerts, exam schedules, terminal marks, report cards, and official announcements. |

---

## 3. MVP Modules Specification

The initial commercial MVP comprises 15 tightly integrated modules.

### Module 1: Authentication & Onboarding
* **Purpose:** Provide secure identity management with multi-tenant context resolution.
* **Primary Users:** All roles.
* **Key Workflows:**
  1. User authenticates via email/password or magic link using Supabase Auth.
  2. System resolves tenant membership (`school_id` and assigned `role`).
  3. If user belongs to multiple schools, provides an interactive tenant switcher.
  4. Enforces role-based session token claims and redirects to corresponding dashboard.
* **Dependencies:** Supabase Auth, `profiles`, `school_memberships`.
* **Acceptance Criteria:** Zero access permitted without verified session; session automatically binds tenant header.

### Module 2: School Configuration
* **Purpose:** Manage school identity, contact information, CBSE affiliation numbers, and branding.
* **Primary Users:** School Administrator, Principal.
* **Key Workflows:**
  1. Configure school name, CBSE affiliation code, school code, logo, and address.
  2. Set operational preferences (attendance cutoff times, grading scale models).
* **Dependencies:** `schools`.
* **Acceptance Criteria:** School profile data accessible only by authenticated members of that school.

### Module 3: Academic Years
* **Purpose:** Define and manage active and historical academic sessions (e.g., "2026–2027").
* **Primary Users:** School Administrator.
* **Key Workflows:**
  1. Create academic session with start date (typically April 1) and end date (March 31).
  2. Mark exactly one session as "Current Active Year".
  3. Archive past academic years in read-only state.
* **Dependencies:** `schools`, `academic_years`.
* **Acceptance Criteria:** All subsequent academic records (classes, attendance, marks) must foreign-key to an academic year.

### Module 4: Classes & Sections
* **Purpose:** Model standard educational hierarchy from Nursery/LKG up to Class 12.
* **Primary Users:** School Administrator.
* **Key Workflows:**
  1. Define Classes (e.g., Class 1 to Class 12).
  2. Define Sections per Class (e.g., "10-A", "10-B").
  3. Assign Class Teachers to sections.
* **Dependencies:** `academic_years`, `classes`, `sections`, `teachers`.
* **Acceptance Criteria:** A section cannot exist without a valid class and academic year.

### Module 5: Subject Management
* **Purpose:** Catalog scholastic subjects (Mathematics, Science, English, Hindi, Social Science) and assign them to classes and teachers.
* **Primary Users:** School Administrator.
* **Key Workflows:**
  1. Create master subject catalog with subject codes.
  2. Link subjects to specific class sections.
  3. Assign subject teachers to specific class-subject combinations.
* **Dependencies:** `classes`, `subjects`, `subject_assignments`.
* **Acceptance Criteria:** Teachers only gain access to enter marks for subjects explicitly assigned to them.

### Module 6: Student Management
* **Purpose:** Complete student lifecycle tracking from admission to transfer certificate.
* **Primary Users:** School Administrator, Principal.
* **Key Workflows:**
  1. Record student admission details (Admission number, full name, DOB, gender, blood group, address).
  2. Assign student to current Academic Year, Class, and Section with Roll Number.
  3. Link student with guardian profiles.
  4. Search and filter student directory by class, section, or admission number.
* **Dependencies:** `students`, `student_enrollments`, `student_guardians`.
* **Acceptance Criteria:** Unique constraint on `(school_id, admission_number)`.

### Module 7: Teacher Management
* **Purpose:** Maintain faculty directory, employment details, and academic assignments.
* **Primary Users:** School Administrator, Principal.
* **Key Workflows:**
  1. Create teacher profile with employee code, qualification, designation, and contact info.
  2. Link teacher profile to Supabase Auth login.
  3. Designate Class Teacher roles and Subject Teacher assignments.
* **Dependencies:** `teachers`, `profiles`.
* **Acceptance Criteria:** Deactivating a teacher disables login while preserving historic attendance and marks entry records.

### Module 8: Role-Specific Dashboards
* **Purpose:** Provide immediate contextual overview and quick actions upon login.
* **Primary Users:** Principal, Admin, Teacher, Student, Parent.
* **Key Workflows:**
  * **Principal Dashboard:** School-wide enrollment counts, today's student attendance %, teacher presence summary, recent notices.
  * **Admin Dashboard:** Quick links to student admissions, class setups, pending verifications, system status.
  * **Teacher Dashboard:** Assigned classes, today's pending attendance prompt, upcoming exams to grade, class notices.
  * **Student Dashboard:** Personal attendance percentage gauge, timetable, upcoming tests, latest announcements.
  * **Parent Dashboard:** Child selector tabs, today's attendance status, recent marks card, principal circulars.
* **Dependencies:** All core entities.
* **Acceptance Criteria:** Dashboard queries load in < 500ms; strictly bounded by user's authorized role and tenant.

### Module 9: Student Attendance
* **Purpose:** Daily session or morning roll-call attendance recording and analytics.
* **Primary Users:** Teacher (Class Teacher), Admin, Principal (Viewer).
* **Key Workflows:**
  1. Class teacher opens assigned section attendance register for today's date.
  2. Defaults all students to 'Present'; teacher marks 'Absent', 'Late', or 'Excused'.
  3. Submits attendance with timestamp.
  4. System computes cumulative attendance percentages.
* **Dependencies:** `sections`, `student_enrollments`, `student_attendance`.
* **Acceptance Criteria:** Only one attendance record per student per date; cannot edit past attendance without Admin/Principal permission.

### Module 10: Teacher Attendance
* **Purpose:** Record and monitor daily faculty attendance and leave.
* **Primary Users:** School Administrator, Principal.
* **Key Workflows:**
  1. Daily faculty check-in recording (Present, Absent, On Leave, Half Day).
  2. Monthly faculty attendance reporting for administrative oversight.
* **Dependencies:** `teachers`, `teacher_attendance`.
* **Acceptance Criteria:** Visible only to Administrator and Principal; teachers can view only their own records.

### Module 11: Notices & Announcements
* **Purpose:** Official digital communication channel replacing printed paper circulars.
* **Primary Users:** Principal and Admin (Publishers); Teachers, Students, Parents (Recipients).
* **Key Workflows:**
  1. Author notice with title, content, target audience filter (All, Specific Class, Teachers Only, Parents Only).
  2. Publish with immediate visibility or schedule publish date.
  3. Feed displays notices in chronological order with unread badges.
* **Dependencies:** `announcements`, `announcement_audiences`.
* **Acceptance Criteria:** Recipients only see notices targeted to their role or enrolled class.

### Module 12: Examinations
* **Purpose:** Configure CBSE-compliant examination terms, cycles, and assessment schedules.
* **Primary Users:** School Administrator, Principal.
* **Key Workflows:**
  1. Create exam cycle (e.g., "Periodic Test 1", "Half-Yearly Examination", "Pre-Board", "Annual Examination").
  2. Configure date sheet per class with max marks and passing marks per subject.
* **Dependencies:** `academic_years`, `examinations`, `exam_schedules`.
* **Acceptance Criteria:** Supports both scholastic grading and internal assessment components.

### Module 13: Marks Entry
* **Purpose:** Secure marks input by assigned subject faculty.
* **Primary Users:** Teacher.
* **Key Workflows:**
  1. Teacher selects assigned class, section, exam, and subject.
  2. Grid loads all enrolled students.
  3. Teacher enters marks with real-time validation against maximum marks.
  4. Marks can be saved as 'Draft' or submitted as 'Finalized'.
* **Dependencies:** `exam_schedules`, `marks`.
* **Acceptance Criteria:** Marks cannot exceed maximum marks defined in exam schedule; cannot edit finalized marks without Admin unlock.

### Module 14: Result Calculation
* **Purpose:** Automated aggregation of marks, weightage calculation, and grade derivation according to CBSE standards.
* **Primary Users:** School Administrator, Principal.
* **Key Workflows:**
  1. System compiles components (Theory, Practical/Internal Assessment, Periodic Tests).
  2. Computes total marks, percentage, and assigns letter grades (A1, A2, B1, B2, C1, C2, D, E).
  3. Generates rank and pass/fail indicators based on configured criteria.
* **Dependencies:** `marks`, `grade_scales`.
* **Acceptance Criteria:** Accurate floating-point calculations with consistent rounding rules.

### Module 15: Report Cards
* **Purpose:** Generate printable and downloadable CBSE-formatted terminal and annual progress reports.
* **Primary Users:** Principal, Admin, Teacher, Student, Parent.
* **Key Workflows:**
  1. Admin or Teacher generates PDF report cards for a section.
  2. Principal reviews and authorizes release.
  3. Once released, Student and Parent can view and download high-resolution PDF cards.
* **Dependencies:** `students`, `marks`, `examinations`, `classes`.
* **Acceptance Criteria:** Professional PDF layout containing school logo, affiliation info, student photo placeholder, scholastic table, attendance summary, teacher remarks, and signature lines.

---

## 4. Explicitly Deferred Features (Post-MVP Roadmap)

The following capabilities are deliberately excluded from the initial MVP to preserve velocity, quality, and core stability:

1. **Fee Management & Online Payment Gateways:** Collection ledgers, fine calculation, receipt generation, and Razorpay/Billdesk payment integrations. (Targeted for Phase 8).
2. **Payroll & Staff Salary Disbursal:** Biometric integration, provident fund, tax calculations, and payslip generation.
3. **Transport Management:** Bus routes, stops, vehicle tracking, GPS telemetry, and driver allocations.
4. **Library Management:** ISBN cataloging, book issue/return tracking, and overdue penalty tracking.
5. **Native Mobile Applications (iOS / Android):** Native apps deferred in favor of a 100% responsive, mobile-first Progressive Web App (PWA).
6. **Advanced AI Tools:** Automated question paper generators, student performance predictive modeling, and AI chatbots.
