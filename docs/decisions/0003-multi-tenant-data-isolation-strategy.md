# ADR 0003: Multi-Tenant Data Isolation Strategy

**Date:** 2026-11-22  
**Status:** ACCEPTED  
**Deciders:** Acadexa Engineering Team

---

## Context
Acadexa serves hundreds of independent schools. Cross-school data leaks would be catastrophic for commercial viability and legal compliance under Indian data protection standards.

## Decision
We adopt **Shared Database, Shared Schema with Mandatory Row Level Security (RLS)**:
1. Every tenant-scoped table contains `school_id UUID NOT NULL REFERENCES schools(id)`.
2. PostgreSQL RLS is enabled on 100% of tenant tables.
3. RLS policies evaluate the tenant context resolved from the authenticated user's session JWT (`auth.current_school_id()`).
4. Cross-tenant queries are blocked at the database engine level, even if application code contains a bug or omits a WHERE clause.

## Alternatives Considered
1. **Database-per-Tenant:** Unprecedented isolation, but cost-prohibitive and unmanageable across 1,000+ schools with frequent schema migrations.
2. **Schema-per-Tenant:** Difficult to manage database connection pools and run cross-tenant administrative metrics.
3. **Application-Only Filtering (No RLS):** Highly vulnerable to developer oversight where a missing `WHERE school_id = ?` exposes other schools' records.

## Consequences
* **Positive:** Maximum operational simplicity, zero per-tenant provisioning delay, guaranteed engine-level data boundary enforcement.
* **Trade-off:** All table queries must include composite indexes beginning with `school_id` to maintain high query throughput.
