# Acadexa — GitHub Integration & Version Control Setup

**Date:** 2026-11-22  
**Status:** VERIFIED & CONFIGURED  
**Repository:** [https://github.com/TaankKrish/Acadexa.git](https://github.com/TaankKrish/Acadexa.git)

---

## 1. Repository Status & Remote Verification

* **Remote Alias:** `origin`
* **Fetch URL:** `https://github.com/TaankKrish/Acadexa.git`
* **Push URL:** `https://github.com/TaankKrish/Acadexa.git`
* **Repository Owner:** `TaankKrish`
* **Repository Name:** `Acadexa`
* **Default / Active Branch:** `main`
* **Upstream Synchronization:** Up to date with `origin/main`
* **Working Tree State:** Clean (`nothing to commit, working tree clean`)
* **Initial Commit:** `a033107cd6a783e445db130ca97cb09421f30269` (`first commit`, containing baseline `README.md`)

---

## 2. MCP vs. CLI Integration Analysis

| Integration Channel | Status | Capabilities & Current Limitations |
|---|---|---|
| **Git CLI (`git`)** | **ACTIVE & VERIFIED** | Full read/write access to local repository history, branches, diffs, and staging. Remote authentication handled through local Git Credential Manager (GCM). |
| **GitHub MCP Server** | **NOT CONFIGURED** | Not present in `mcp_config.json`. Direct Git CLI operations are utilized exclusively for version control. GitHub PR/Issue APIs can be added in future phases via `@modelcontextprotocol/server-github` if desired. |

---

## 3. Branching Strategy

To guarantee continuous stability, multi-tenant security verification, and auditability, Acadexa follows a structured **Trunk-Based / Feature-Branch Workflow**:

```mermaid
gitGraph
   commit id: "a033107 (init)"
   branch develop
   checkout develop
   commit id: "Phase 0 Docs"
   branch feature/phase1-auth
   checkout feature/phase1-auth
   commit id: "Supabase Auth setup"
   commit id: "Login UI"
   checkout develop
   merge feature/phase1-auth
   branch feature/phase2-school-admin
   checkout feature/phase2-school-admin
   commit id: "Tenant schema"
   checkout develop
   merge feature/phase2-school-admin
   checkout main
   merge develop tag: "v0.1.0-alpha"
```

### Branch Conventions:
* `main`: Production-ready release branch. Strictly protected. Deployments to Vercel production trigger from this branch.
* `develop`: Integration branch for completed and verified features across phases.
* `feature/<phase-number>-<module-name>`: Ephemeral development branches (e.g., `feature/phase1-auth-onboarding`, `feature/phase2-tenant-management`).
* `fix/<issue-description>`: Bug fixes for identified defects.
* `chore/<task>`: Documentation, tooling, or CI updates.

---

## 4. Git Commit Standards

Acadexa enforces the **Conventional Commits** specification (`<type>(<scope>): <short description>`):

* `feat(auth)`: Add multi-tenant school membership selector
* `fix(attendance)`: Fix date range calculation in student attendance query
* `docs(arch)`: Update database isolation decision record
* `chore(config)`: Add Next.js bundle analyzer configuration
* `test(exams)`: Add unit tests for CBSE GPA calculation engine

### Prohibitions:
1. **Never commit secrets:** No `.env`, `.env.local`, service role keys, or database connection strings.
2. **Never commit build artifacts:** `.next/`, `node_modules/`, `coverage/`, `dist/`.
3. **Never force push to `main` or `develop`.**

---

## 5. Security & Verification Rules

1. Before pushing any commit, a clean `git status` check is mandated.
2. All additions must be reviewed against `.gitignore`.
3. Merges into `main` require passing automated linting, type-checking (`tsc --noEmit`), and Vitest suites.
