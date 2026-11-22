# Acadexa — UI Design System & Component Guidelines

**Project:** Acadexa  
**Document Version:** 1.0.0-PROD-PHASE0  
**Design Philosophy:** Modern, Purpose-Built, High-Density, Accessible SaaS for Indian CBSE Schools  
**Primary CSS Framework:** Tailwind CSS with Radix UI Headless Primitives

---

## 1. Brand Direction & Visual Identity

Acadexa's visual language embodies **academic authority, institutional trustworthiness, operational clarity, and modern digital efficiency**.

It intentionally avoids two common design flaws:
1. *Consumer playfulness / childish cartoon styling* (inappropriate for institutional school management and board examinations).
2. *Cluttered, dark, tabular legacy desktop styling* (intimidating and fatigue-inducing for teachers and parents).

---

## 2. Color System & Semantic Tokens

The color palette is built on deep institutional navy, modern slate neutrals, and high-contrast semantic accents:

| Token Name | Hex Code | Tailwind Equivalent | Purpose / Application |
|---|---|---|---|
| **Brand Primary (Oxford Navy)** | `#1E293B` / `#0F172A` | `slate-900` / `slate-950` | Primary navigation sidebar, brand logos, primary page headings. |
| **Brand Accent (Academic Indigo)** | `#3B82F6` / `#2563EB` | `blue-600` / `blue-700` | Primary buttons, active tab indicators, links, focus rings. |
| **Neutral Surface (Base)** | `#FFFFFF` | `white` | Card backgrounds, table bodies, modal surfaces. |
| **Neutral Background (Canvas)** | `#F8FAFC` | `slate-50` | Main application viewport canvas background. |
| **Neutral Border** | `#E2E8F0` | `slate-200` | Card borders, table dividers, input borders. |
| **Neutral Muted Text** | `#64748B` | `slate-500` | Subtitles, table headers, timestamp labels. |
| **Success Accent (Attendance Present)** | `#10B981` | `emerald-500` | Present badges, passing grades, success toasts. |
| **Warning Accent (Late / Draft)** | `#F59E0B` | `amber-500` | Late attendance, unsubmitted marks, pending verifications. |
| **Danger Accent (Absent / Critical)** | `#EF4444` | `rose-500` | Absent marks, failed validation, destructive delete buttons. |
| **Info Accent (Notice / Circular)** | `#06B6D4` | `cyan-500` | General announcements, calendar tags, informational badges. |

---

## 3. Typography Hierarchy

* **Primary Font Family:** `Inter`, `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `Roboto`, `sans-serif`
* **Heading Display Font:** `Plus Jakarta Sans` or `Inter` (Font weights: 600 Semi-Bold, 700 Bold)
* **Tabular / Marks Font:** `Inter` with OpenType `tabular-nums` (`font-mono` or `font-feature-settings: 'tnum'`) for perfect numerical alignment in marks grids and roll-call registers.

### Type Scale:
* **H1 (Page Title):** `24px` (`text-2xl`), font-weight: 700, line-height: `1.25`
* **H2 (Section Header):** `20px` (`text-xl`), font-weight: 600, line-height: `1.3`
* **H3 (Card Header):** `16px` (`text-base`), font-weight: 600, line-height: `1.4`
* **Body Regular:** `14px` (`text-sm`), font-weight: 400, line-height: `1.5`
* **Body Small / Captions:** `12px` (`text-xs`), font-weight: 500, line-height: `1.4`

---

## 4. Spacing, Elevation & Layout Grid

* **Base Grid Unit:** 4px / 8px scale (`p-2`, `p-4`, `p-6`, `p-8`).
* **Card Elevation:** Subtle border with slight shadow: `border border-slate-200 shadow-sm rounded-lg bg-white`.
* **Responsive Breakpoints:**
  * `sm: 640px` (Mobile landscape, basic parent card stack)
  * `md: 768px` (Tablet / collapsed sidebar)
  * `lg: 1024px` (Standard desktop / expanded sidebar)
  * `xl: 1280px` (High-density tabular mark sheets and timetable grids)

---

## 5. Standard Component Patterns

### A. Navigation & Shell Layout
* **Left Sidebar:** Dark slate or clean white with active item highlighting. Displays school logo, school name badge, active academic year, role badge, and role-filtered navigation items.
* **Top Header:** Tenant context indicator, search trigger (`Cmd + K`), academic session pill, notification bell (announcements), and user profile dropdown.

### B. Table & Data Grid Pattern
* Sticky table headers (`sticky top-0 bg-slate-50`).
* Zebra striping or subtle hover highlight (`hover:bg-slate-50/80`).
* Integrated column sorting, search input, and pagination bar.
* Responsive horizontal overflow container with shadow cues.

### C. Attendance Recording Grid Pattern
* Class teacher fast-entry interface:
  * Default state: All students initialized to **Present** (Green).
  * Single-click toggles: `P` (Present), `A` (Absent - Red), `L` (Late - Amber).
  * Bulk action: "Mark All Present", "Clear All".
  * Summary bar at the top displaying real-time counters: Total (42), Present (40), Absent (2).

### D. Examination Marks Entry Pattern
* Spreadsheet-style high-speed keyboard navigation (`Tab` moves right, `Enter` moves down).
* Immediate inline validation: typing `85` when max marks is `80` immediately flags border red with message *"Exceeds max marks (80)"*.
* Automatic autosave draft indicators.

---

## 6. Role-Specific Screen Generation Plan (Google Stitch Roadmap)

When Google Stitch MCP credentials are authenticated in Phase 1, the following screens will be generated in priority order:

| Priority | Screen Name | Role | Core Layout & Features |
|---|---|---|---|
| **P1** | **Principal Executive Dashboard** | Principal | Metrics ribbon (Attendance %, Fees %, Faculty Count), live announcements, school alert feed. |
| **P2** | **Teacher Class Attendance Register** | Teacher | Section selector, date picker, quick roll-call toggle buttons, submit button with confirmation modal. |
| **P3** | **Teacher Marks Entry Sheet** | Teacher | Tabular marks input grid, max marks banner, autosave indicator, draft vs. submit action bar. |
| **P4** | **Student & Guardian Portal** | Parent / Student | Child switcher tab, attendance calendar gauge, terminal exam report card preview, notice board. |
| **P5** | **Admin School Configuration & Session Setup** | Admin | Academic year management form, class/section tree, staff assignment matrix. |
| **P6** | **CBSE Standard Report Card Template** | All | Printable PDF-ready layout with school crest, scholastic breakdown, co-scholastic grades, attendance, and signatures. |
