# ADR 0002: Supabase Backend Integration

**Date:** 2026-11-22  
**Status:** ACCEPTED  
**Deciders:** Acadexa Engineering Team

---

## Context
Building a custom backend from scratch (e.g., Express/Fastify + raw PostgreSQL) requires significant development time for authentication, connection pooling, file storage, and real-time synchronization.

## Decision
We adopt **Supabase** as the unified BaaS (Backend-as-a-Service) platform:
* **PostgreSQL 16:** Relational database core.
* **Supabase Auth:** Session and JWT management with cookie-based SSR support.
* **Row Level Security (RLS):** In-engine multi-tenant security enforcement.
* **Supabase Storage:** S3-compatible asset and document storage.

## Alternatives Considered
1. **Custom Node.js API + Raw PostgreSQL:** Maximum flexibility, but significantly increases time-to-market and infrastructure maintenance overhead.
2. **Firebase:** Non-relational NoSQL database is ill-suited for complex academic relationships, report card aggregation, and relational integrity.

## Consequences
* **Positive:** Drastically accelerated development; built-in auth, storage, and database connection pooling (Supavisor); native RLS guarantees data isolation.
* **Trade-off:** Complex relational aggregations must be optimized with PostgreSQL stored procedures or carefully constructed views to avoid client N+1 queries.
