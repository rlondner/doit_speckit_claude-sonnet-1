<!--
SYNC IMPACT REPORT
==================
Version change: (none) → 1.0.0  (new constitution — initial ratification)
Modified principles: N/A (initial creation)
Added sections:
  - Core Principles (I–VII)
  - Style & Tooling
  - Development Workflow
  - Governance
Removed sections: N/A
Templates reviewed:
  ✅ .specify/templates/plan-template.md  — Constitution Check gate aligns; no test rows required
  ✅ .specify/templates/spec-template.md  — Testing section marked optional; no changes needed
  ✅ .specify/templates/tasks-template.md — Test task phases already marked OPTIONAL; no changes needed
  ✅ .specify/templates/constitution-template.md — used as source; no edits needed
  ⚠ .specify/templates/commands/ — directory not found; no command files to update
Follow-up TODOs:
  - TODO(RATIFICATION_DATE): confirm original project start date if different from 2026-05-08
-->

# DoIt SpecKit Constitution

## Core Principles

### I. Clean Code

Every module, function, and variable MUST have a single, clear responsibility.
Code MUST be readable without comments: names are documentation.
Dead code, unused imports, and commented-out blocks MUST be removed before merge.
Complexity MUST be justified; if a simpler implementation exists, it MUST be preferred.

**Rationale**: Unreadable or over-engineered code is a liability. Clean code reduces
onboarding friction and maintenance cost.

### II. Simple UX & Responsive Design

Every UI component MUST work correctly on mobile (≥ 320 px), tablet, and desktop
viewports without separate code paths — use Tailwind responsive utilities exclusively.
User flows MUST be completable in the fewest possible steps; no unnecessary modals,
wizards, or confirmation dialogs unless data loss is genuinely at risk.
Error states, loading states, and empty states MUST always be handled and visible
to the user.

**Rationale**: Users abandon complex or broken UIs. Responsive-first design with
shadcn/Tailwind keeps the component surface small and consistent.

### III. Minimal Dependencies

Before adding any third-party package, a built-in platform API or an already-present
dependency MUST be evaluated first.
Each new dependency MUST be approved with an explicit reason recorded in the PR
description (e.g., "adds X that is not feasible with stdlib/existing deps").
Dependencies that overlap in functionality MUST NOT coexist (e.g., two date
libraries, two HTTP clients).

**Rationale**: Every added dependency is a surface for vulnerabilities, breakage,
and bundle-size inflation. Prefer the platform.

### IV. Tech Stack

**Backend API**: NestJS (Node.js) MUST be used for all server-side API logic.
Controllers, services, and modules MUST follow NestJS conventions.

**Frontend**: Next.js (App Router) with React, Tailwind CSS, and shadcn/ui MUST
be used for all web frontend work. No additional UI component libraries may be
introduced without amending this constitution.

**Language**: TypeScript MUST be used across both frontend and backend. JavaScript
files (`.js`, `.jsx`) MUST NOT be introduced into the project.

**Rationale**: A fixed, well-understood stack eliminates decision fatigue and keeps
tooling, type safety, and DX consistent end-to-end.

### V. Storage Strategy

**Demo / local development**: `localStorage` MUST be used as the persistence layer.
No database connection is required for demo mode.

**Production**: PostgreSQL MUST be used as the database. Data access MUST go through
Next.js API routes (not direct client-to-DB connections). NestJS services may access
PostgreSQL via a dedicated data-access layer.

Switching between storage modes MUST be controlled by environment variables, not
by code branching on runtime conditions.

**Rationale**: localStorage keeps demos self-contained and dependency-free; PostgreSQL
provides the durability and query power needed for production workloads.

### VI. API Conventions

All APIs MUST be RESTful: resources are nouns, HTTP verbs express intent
(GET / POST / PUT / PATCH / DELETE).
All request and response bodies MUST be JSON; `Content-Type: application/json` MUST
be set on every response that carries a body.
HTTP status codes MUST be semantically correct (200, 201, 400, 401, 403, 404, 409,
422, 500 — not 200 for errors).
Error responses MUST follow the shape `{ "error": "<message>", "code": "<slug>" }`.

**Rationale**: Consistent, predictable APIs reduce integration friction and make
debugging straightforward.

### VII. No Testing

No tests of any kind MUST be written: no unit tests, no integration tests, no
end-to-end tests, no contract tests, no snapshot tests.
Test frameworks (Jest, Vitest, Playwright, Cypress, Supertest, etc.) MUST NOT be
added as dependencies.
Task lists and plans MUST NOT include test tasks. Spec acceptance scenarios are
used only as human-readable descriptions of desired behavior, not as automated tests.

**This principle supersedes all other guidance, templates, or tooling defaults
that reference or encourage testing.**

**Rationale**: Explicitly prohibited by project policy to maximize delivery velocity
in this context. Test infrastructure adds complexity and maintenance burden that is
not warranted here.

## Style & Tooling

ESLint (with the recommended TypeScript ruleset) and Prettier MUST be configured
and enforced via pre-commit hooks or CI.
`strict: true` MUST be set in every `tsconfig.json`. `any` types MUST NOT be used;
use `unknown` with type guards instead.
All files MUST pass lint and type-check cleanly before merge. Lint-disable comments
(`// eslint-disable`) MUST NOT be used as a fix; fix the underlying issue instead.
Import order MUST follow: built-ins → external packages → internal aliases → relative
paths, enforced by ESLint import plugin.

## Development Workflow

Feature work MUST be done on named branches and merged via pull request.
Each PR MUST describe: what changed, why, and any constitution compliance notes.
Complexity violations (deviations from Principle III or IV) MUST be logged in the
plan's Complexity Tracking table before the PR is opened.
Environment configuration MUST use `.env` files; secrets MUST NOT be committed.
The `main` branch MUST always be in a deployable state.

## Governance

This constitution supersedes all other project guidance, templates, agent defaults,
and framework conventions where they conflict.
Amendments require: (1) a written rationale, (2) a version bump per the semantic
versioning policy below, (3) updating this file and any affected templates.

**Versioning policy**:
- MAJOR: backward-incompatible principle removal or redefinition (e.g., replacing
  the tech stack, reversing the no-testing rule).
- MINOR: new principle or section added, or materially expanded guidance.
- PATCH: clarifications, wording fixes, non-semantic refinements.

Compliance is reviewed at PR time: every PR author is responsible for verifying
that their changes do not violate this constitution.

**Version**: 1.0.0 | **Ratified**: 2026-05-08 | **Last Amended**: 2026-05-08
