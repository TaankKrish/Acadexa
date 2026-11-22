# ADR 0006: Testing and Quality Assurance Strategy

**Date:** 2026-11-22  
**Status:** ACCEPTED  
**Deciders:** Acadexa Engineering Team

---

## Context
School ERPs handle sensitive academic and student records. Errors in attendance aggregation, marks entry, or grade calculations directly damage institutional credibility and student academic standing.

## Decision
We adopt a **Pyramid Testing Strategy with Vitest and Playwright**:
1. **Unit Testing (Vitest):** Core mathematical and business calculations:
   * CBSE 9-point and 8-point grading scale conversions.
   * Internal assessment vs. theory marks weightage aggregation.
   * Student attendance percentage and shortfall detection.
2. **Integration Testing (Vitest + Supabase Local/Mock):**
   * Server Action authorization and Zod schema parsing.
   * Multi-tenant RLS isolation validation (confirming a query for School A cannot read School B data).
3. **End-to-End Testing (Playwright):**
   * Critical user journeys: Login, Class Teacher attendance submission, Marks entry, Report card generation.

## Alternatives Considered
1. **Jest:** Slower in modern ESM / TypeScript projects compared to Vitest, which shares Vite's fast transformation pipeline.
2. **Cypress:** Heavier runtime overhead compared to Playwright; Playwright provides superior multi-tab and multi-context testing (ideal for verifying simultaneous teacher and student sessions).

## Consequences
* **Positive:** High test execution speed with Vitest; reliable verification of multi-tenant security boundaries with Playwright.
* **Trade-off:** Requires maintaining test seeds and fixtures that mirror realistic CBSE school data structures.
