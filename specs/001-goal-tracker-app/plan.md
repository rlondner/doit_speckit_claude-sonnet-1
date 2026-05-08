# Implementation Plan: Do It — Goal Tracking App

**Branch**: `001-goal-tracker-app` | **Date**: 2026-05-08 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-goal-tracker-app/spec.md`

## Summary

A two-column goal tracking web app ("Do It") built with Next.js 14 (App Router) + NestJS + TypeScript. Goals persist in browser `localStorage` (demo mode) or PostgreSQL (production mode), switched via a single `STORAGE_MODE` environment variable. The UI uses shadcn/ui components, Tailwind CSS v4 `@theme` for the "Radiant Editorial" orange design system, and `date-fns` for all date math. The NestJS backend exposes a RESTful Goals API with OpenAPI documentation served via a Swagger UI at `/api/docs`.

## Technical Context

**Language/Version**: TypeScript 5.x, Node.js 20+
**Primary Dependencies**: Next.js 14+ (App Router), React 18, Tailwind CSS v4 (@theme), shadcn/ui, date-fns 3.x, NestJS 10, @nestjs/swagger, class-validator, class-transformer, pg (postgres driver)
**Storage**: PostgreSQL (production) / localStorage (demo) — controlled by `STORAGE_MODE` env var (`demo` | `production`)
**Testing**: None (Constitution Principle VII — No Testing)
**Target Platform**: Web (desktop/tablet primary; mobile ≥ 320 px secondary)
**Project Type**: Web application (Next.js App Router frontend + NestJS backend)
**Performance Goals**: Add-to-view goal flow < 30 s (SC-001); all state mutations reflect without page reload
**Constraints**: Demo mode must be fully offline — zero network requests; no page reloads for state changes
**Scale/Scope**: Single-user; small dataset (< 1 000 goals expected)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Clean Code | ✅ PASS | Single-responsibility modules; TypeScript strict mode; no dead code |
| II. Simple UX & Responsive Design | ✅ PASS | Two-step max flows; Tailwind responsive utilities only; empty/error/loading states planned for all views |
| III. Minimal Dependencies | ✅ PASS | `date-fns` is the sole date library; `shadcn/ui` is the sole UI library; no overlapping packages |
| IV. Tech Stack | ✅ PASS | NestJS backend, Next.js App Router frontend, TypeScript throughout; no `.js`/`.jsx` files |
| V. Storage Strategy | ✅ PASS | `localStorage` (demo) / PostgreSQL (production); env-var controlled; no direct client-to-DB connections |
| VI. API Conventions | ✅ PASS | RESTful `/goals` resource; JSON bodies; semantic HTTP codes (200/201/204/400/404/422/500); standard error shape |
| VII. No Testing | ✅ PASS | No test files; no test frameworks; no test tasks in plan |

**Gate result**: ALL PASS — proceed to Phase 0.

**Post-design re-check**: See bottom of this file after Phase 1 artifacts are complete.

## Project Structure

### Documentation (this feature)

```text
specs/001-goal-tracker-app/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
└── contracts/
    └── openapi.yaml     # Phase 1 output — Goals API contract
```

### Source Code (repository root)

```text
backend/                        # NestJS API server (production mode only)
├── src/
│   ├── goals/
│   │   ├── dto/
│   │   │   ├── create-goal.dto.ts
│   │   │   └── update-goal.dto.ts
│   │   ├── entities/
│   │   │   └── goal.entity.ts
│   │   ├── goals.controller.ts
│   │   └── goals.module.ts
│   ├── goals.service.ts        # PostgreSQL data access via pg
│   ├── app.module.ts
│   └── main.ts                 # Swagger bootstrap + CORS config
├── .env.example
├── package.json
└── tsconfig.json

frontend/                       # Next.js 14 App Router
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx            # Dashboard: two-column layout
│   │   └── globals.css         # Tailwind v4 @theme definitions
│   ├── components/
│   │   ├── ui/                 # shadcn generated (Button, Dialog, Checkbox, etc.)
│   │   ├── GoalCard.tsx        # Single goal row with checkbox + actions
│   │   ├── GoalColumn.tsx      # Active / Completed column wrapper
│   │   └── AddGoalModal.tsx    # Modal with title + end date form
│   └── lib/
│       ├── storage/
│       │   ├── types.ts        # Goal type + StorageAdapter interface
│       │   ├── factory.ts      # createStorageAdapter() reads NEXT_PUBLIC_STORAGE_MODE
│       │   ├── local-storage-adapter.ts
│       │   └── api-storage-adapter.ts  # Calls NestJS REST API
│       └── date-utils.ts       # date-fns wrappers (daysRemaining, isUrgent)
├── .env.example
├── package.json
└── tsconfig.json
```

**Structure Decision**: Option 2 (Web application). Separate `backend/` (NestJS) and `frontend/` (Next.js) workspaces. The storage adapter in the frontend abstracts away which backend is in use — `local-storage-adapter` never touches the network; `api-storage-adapter` proxies all calls to the NestJS API which owns the PostgreSQL connection.

## Complexity Tracking

> No constitution violations. No entries required.

---

## Post-Design Constitution Re-Check

*Completed after Phase 1 artifacts (research.md, data-model.md, contracts/, quickstart.md).*

| Check | Result |
|-------|--------|
| Storage adapter adds a Repository-like abstraction | ✅ Justified — required by FR-011/SC-005 to support two mutually exclusive backends without code-branching at runtime |
| @nestjs/swagger adds a dependency for Swagger UI | ✅ Justified — explicitly requested by user; no overlap with any existing dependency |
| date-fns adds a dependency | ✅ Justified — complex calendar-day arithmetic; explicitly requested; no other date library present |
| Two separate packages (backend + frontend) | ✅ Justified — NestJS and Next.js have incompatible runtime models; cannot coexist in a single package |
