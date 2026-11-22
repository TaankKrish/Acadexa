# ADR 0005: Git Branching and Release Strategy

**Date:** 2026-11-22  
**Status:** ACCEPTED  
**Deciders:** Acadexa Engineering Team

---

## Context
A disciplined release workflow is critical for maintaining stability and tracking multi-phase progress without risking production regressions.

## Decision
We adopt **Trunk-Based Development with Protected Release and Integration Branches**:
1. `main`: Production branch. Automatically deployed to Vercel Production. Direct commits are blocked.
2. `develop`: Active integration branch. Deployed to Vercel Staging/Preview.
3. `feature/<phase>-<module>`: Ephemeral feature branches created from `develop` and merged via Pull Requests after passing checks.
4. Conventional Commits standard (`feat`, `fix`, `docs`, `chore`, `test`) is enforced.

## Alternatives Considered
1. **Full GitFlow:** Too heavyweight for a fast-moving SaaS startup; introduces merge overhead with long-lived release and hotfix branches.
2. **Direct Push to Main:** High risk of breaking the build, introducing security flaws, or corrupting production environments.

## Consequences
* **Positive:** Clear audit trail, fast feedback loops, automated CI validations on PRs.
* **Trade-off:** Requires developer discipline in submitting PRs and adhering to commit formatting rules.
