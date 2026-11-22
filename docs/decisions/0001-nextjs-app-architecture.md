# ADR 0001: Next.js 15 App Router Architecture

**Date:** 2026-11-22  
**Status:** ACCEPTED  
**Deciders:** Acadexa Engineering Team

---

## Context
Acadexa requires a full-stack web framework capable of delivering high rendering speed, robust server-side security, role-based routing, and responsive dashboard experiences across desktop and mobile devices.

## Decision
We adopt **Next.js 15 with App Router, React 19, and TypeScript**.
* Data fetching is handled via React Server Components (RSC).
* Mutations are handled via Server Actions with strict Zod validation.
* Route grouping `(dashboard)/[role]/` enforces role-specific navigation layouts.

## Alternatives Considered
1. **Vite + React SPA:** Faster local builds, but leaves authentication guards and API tokens entirely on the client, exposing business logic and making SSR report generation difficult.
2. **Remix / React Router 7:** Excellent full-stack framework, but lacks the ecosystem maturity, Vercel edge deployment integration, and widespread developer familiarity compared to Next.js.

## Consequences
* **Positive:** Reduced client bundle size, direct secure database access in RSC, integrated image and font optimization, seamless deployment on Vercel.
* **Trade-off:** Developers must strictly observe the `'use client'` boundary and avoid leaking server state into interactive client components.
