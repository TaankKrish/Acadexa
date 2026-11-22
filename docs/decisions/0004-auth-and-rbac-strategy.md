# ADR 0004: Authentication and Role-Based Authorization Strategy

**Date:** 2026-11-22  
**Status:** ACCEPTED  
**Deciders:** Acadexa Engineering Team

---

## Context
Schools have five distinct user personas: Principal, School Administrator, Teacher, Student, and Parent. Furthermore, a single user may have multiple roles or belong to more than one school (e.g., a teacher who is also a parent in the same school).

## Decision
We decouple **Identity (Auth)** from **Institutional Membership (Authorization)**:
1. `profiles`: Global user record tied 1:1 to `auth.users.id`.
2. `school_memberships`: Junction table mapping `profile_id` + `school_id` + `role`.
3. Next.js Middleware checks user session cookies and inspects active membership.
4. If multiple active memberships exist, an interactive tenant/role switcher allows the user to select their active working context.
5. In-flight API requests carry the selected tenant context verified against the user's membership records.

## Alternatives Considered
1. **Hardcoding Role in `auth.users` metadata:** Fails when a user teaches at School A and has a child at School B.
2. **Separate Login Portals per Role:** Confuses users who hold multiple responsibilities and increases maintenance overhead.

## Consequences
* **Positive:** Clean support for multi-school staff, parent-teachers, and future organizational expansions.
* **Trade-off:** Requires a context-resolution step during login and session restoration.
