# Tasks: Do It — Goal Tracking App

**Input**: Design documents from `/specs/001-goal-tracker-app/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/openapi.yaml ✅, quickstart.md ✅

**Tests**: None — Constitution Principle VII explicitly prohibits test files and test frameworks.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US4)
- Exact file paths are included in all descriptions

## Path Conventions

Web application — `backend/src/` (NestJS) and `frontend/src/` (Next.js App Router) at repository root.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize both workspace packages with correct tech stack and tooling.

- [X] T001 Initialize Next.js 14 App Router project with TypeScript in `frontend/` (npx create-next-app@latest --typescript --app --tailwind --src-dir --no-eslint frontend), then replace the generated tailwind config with Tailwind v4 `@import "tailwindcss"` approach by installing `tailwindcss@next` and `@tailwindcss/vite` or `@tailwindcss/postcss`; confirm `frontend/package.json` lists next, react, react-dom, typescript, date-fns, tailwindcss
- [X] T002 Initialize NestJS project in `backend/` (npx @nestjs/cli new backend --package-manager npm --strict), then install additional dependencies: `npm install @nestjs/swagger swagger-ui-express class-validator class-transformer pg`; confirm `backend/package.json` lists all required packages
- [X] T003 [P] Create `frontend/.env.example` with `NEXT_PUBLIC_STORAGE_MODE=demo` and `NEXT_PUBLIC_API_URL=http://localhost:3001` per quickstart.md
- [X] T004 [P] Create `backend/.env.example` with `DATABASE_URL=postgresql://user:password@localhost:5432/doit` and `PORT=3001` per quickstart.md

**Checkpoint**: Both workspace packages initialize and run (`npm run dev` in frontend, `npm run start:dev` in backend)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core types, design tokens, date utilities, and the localStorage storage adapter that all user story phases depend on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T005 Define `Goal`, `GoalStatus`, `CreateGoalInput`, `UpdateGoalInput`, and `StorageAdapter` TypeScript types exactly as specified in data-model.md in `frontend/src/lib/storage/types.ts`
- [X] T006 [P] Implement `daysRemaining`, `isUrgent`, and `daysLabel` functions using `differenceInCalendarDays` from date-fns v3 as specified in research.md section 2 in `frontend/src/lib/date-utils.ts`
- [X] T007 Configure Tailwind v4 `@theme` block with the full "Radiant Editorial" orange palette (all `--color-*`, `--font-sans`, and `--radius-*` tokens) as specified in research.md section 1 in `frontend/src/app/globals.css`; the file must start with `@import "tailwindcss";` then the `@theme { }` block
- [X] T008 [P] Set up Next.js root layout loading Plus Jakarta Sans from Google Fonts via `<link>` in `<head>` and applying `font-sans bg-background text-foreground` body classes in `frontend/src/app/layout.tsx`
- [X] T009 Install shadcn/ui components from within `frontend/` directory: `npx shadcn@latest init` (New York style, Tailwind v4), then `npx shadcn@latest add button dialog checkbox input label badge card`; generated files land in `frontend/src/components/ui/`
- [X] T010 Implement `LocalStorageAdapter` that reads/writes a `Goal[]` JSON array under the `"doit_goals"` key, uses `crypto.randomUUID()` for IDs, and handles `localStorage` unavailability by throwing a descriptive error, as specified in data-model.md localStorage schema in `frontend/src/lib/storage/local-storage-adapter.ts`
- [X] T011 Implement `createStorageAdapter()` factory that reads `process.env.NEXT_PUBLIC_STORAGE_MODE` and returns a `LocalStorageAdapter` for `"demo"` or an `ApiStorageAdapter` for `"production"`, with `"demo"` as the default, as specified in research.md section 4 in `frontend/src/lib/storage/factory.ts`

**Checkpoint**: Foundation ready — user story implementation can now begin.

---

## Phase 3: User Story 1 — View and Manage Current Goals (Priority: P1) 🎯 MVP

**Goal**: A user opens the app and sees all active goals in the left column with days-remaining countdowns. Goals expiring within 3 days are highlighted. Checking a goal presents move-to-complete and delete actions. All state mutations reflect without page reload.

**Independent Test**: Open the app in demo mode with pre-seeded goals in localStorage (`localStorage.setItem("doit_goals", JSON.stringify([...]))`). Verify: goals appear in left column with correct countdown labels; goals ≤ 3 days show yellow highlight; checking a goal reveals Complete and Delete buttons; clicking Complete removes the goal from the left column; clicking Delete removes it entirely.

- [X] T012 [US1] Create `GoalCard` component that accepts a `Goal` prop and renders: title (truncated to one line via Tailwind `truncate`), days-remaining label from `daysLabel()`, yellow urgent background (`bg-urgent border border-urgent-border`) when `isUrgent()` is true, a shadcn `Checkbox`, and — when the checkbox is checked — two shadcn `Button` actions ("Mark Complete" and "Delete") that call `onComplete(id)` and `onDelete(id)` callback props in `frontend/src/components/GoalCard.tsx`
- [X] T013 [US1] Create `GoalColumn` component that accepts `title: string`, `goals: Goal[]`, `emptyMessage: string`, and optional `onComplete`/`onDelete` callbacks; renders the column heading, maps goals to `GoalCard` components (passing callbacks through), and shows `emptyMessage` when the goals array is empty, using tonal background (`bg-muted rounded-xl p-4`) for section separation in `frontend/src/components/GoalColumn.tsx`
- [X] T014 [US1] Implement the dashboard page: call `createStorageAdapter()` once, load all goals into React state via `useEffect`, split into `activeGoals` (status === 'active') and `completedGoals` (status === 'completed'), and render a two-column layout (`grid grid-cols-2 gap-6`) with the left `GoalColumn` showing active goals in `frontend/src/app/page.tsx`; use `'use client'` directive since the page uses React state and localStorage
- [X] T015 [US1] Wire up `onComplete` and `onDelete` handlers in `frontend/src/app/page.tsx`: `onComplete` calls `adapter.updateGoal(id, { status: 'completed' })` then refreshes goal state; `onDelete` calls `adapter.deleteGoal(id)` then refreshes goal state — all without page reload

**Checkpoint**: US1 fully functional — active goals visible, urgency highlighted, complete/delete actions work.

---

## Phase 4: User Story 2 — Add a New Goal (Priority: P2)

**Goal**: A user clicks "Add Goal" to open a modal form, enters a title and end date, submits, and the new goal immediately appears in the active column with the correct countdown. Inline validation prevents empty submissions.

**Independent Test**: Starting from empty localStorage, click "Add Goal," enter a title and end date, submit — confirm the modal closes and the goal appears in the left column with a correct days-remaining label. Test validation by submitting with blank title (expect error), submitting with blank date (expect error), and clicking Cancel (expect no goal created).

- [X] T016 [US2] Create `AddGoalModal` component using shadcn `Dialog`, `Input`, and `Button`; include a controlled title field and a date `Input` (`type="date"`); show inline validation errors ("Title is required", "End date is required") when fields are blank on submit; call `onSubmit({ title, endDate })` callback prop with validated values and `onClose` prop to close the modal in `frontend/src/components/AddGoalModal.tsx`
- [X] T017 [US2] Add an "Add Goal" `Button` (orange gradient primary style using `bg-gradient-to-r from-primary to-primary-dark text-primary-fg`) above the left column in `frontend/src/app/page.tsx`; wire it to open `AddGoalModal`; on modal submit call `adapter.createGoal(input)` then refresh goal state so the new goal appears immediately without page reload

**Checkpoint**: US1 + US2 both functional — goals can be created and then managed.

---

## Phase 5: User Story 3 — View Completed Goals (Priority: P3)

**Goal**: A user views the right column to see all goals they have marked complete. The right column shows an empty state when no goals are completed.

**Independent Test**: Mark at least one active goal as complete, then verify it appears in the right column and no longer appears in the left column. Reload the page and verify the completed goal persists in the right column. Confirm an empty state message ("No completed goals yet") shows when no goals are completed.

- [X] T018 [P] [US3] Update `GoalColumn` in `frontend/src/components/GoalColumn.tsx` to accept an optional `readonly?: boolean` prop; when `readonly` is true, render goals without checkbox or action buttons — show only the goal title (completed goals are read-only per spec assumption); confirm the empty state message renders correctly when `goals` is empty
- [X] T019 [US3] Integrate the completed goals column into the dashboard in `frontend/src/app/page.tsx` by passing `completedGoals` to a second `GoalColumn` in the right grid column with `title="Completed"`, `emptyMessage="No completed goals yet"`, and `readonly={true}`

**Checkpoint**: Both columns fully functional — goals flow from left (active) to right (completed) and the right column persists and displays correctly.

---

## Phase 6: User Story 4 — Storage Mode Configuration (Priority: P4)

**Goal**: An operator sets `NEXT_PUBLIC_STORAGE_MODE=production` and `STORAGE_MODE=production`, starts the NestJS backend with a Postgres connection string, and goals persist server-side via the REST API defined in `contracts/openapi.yaml`.

**Independent Test**: Start the backend with `DATABASE_URL` set, set frontend env to `NEXT_PUBLIC_STORAGE_MODE=production`, add/complete/delete goals, then verify data persists across browser refreshes and is stored in PostgreSQL. Switch back to demo mode and verify localStorage is used instead.

- [X] T020 [P] [US4] Create NestJS `Goal` entity class matching the PostgreSQL schema from data-model.md (id UUID, title VARCHAR(255), endDate DATE mapped to `end_date`, status VARCHAR(16), createdAt TIMESTAMPTZ mapped to `created_at`) in `backend/src/goals/entities/goal.entity.ts`
- [X] T021 [P] [US4] Create `CreateGoalDto` with `@IsString() @MinLength(1) @MaxLength(255)` on `title` and `@IsDateString()` on `endDate`, plus `@ApiProperty` decorators from `@nestjs/swagger` as shown in research.md section 3 in `backend/src/goals/dto/create-goal.dto.ts`
- [X] T022 [P] [US4] Create `UpdateGoalDto` with `@IsIn(['active', 'completed'])` on `status` and `@ApiProperty` decorator in `backend/src/goals/dto/update-goal.dto.ts`
- [X] T023 [US4] Implement `GoalsService` that uses the `pg` `Pool` (connection string from `process.env.DATABASE_URL`) to implement: `listGoals()` → `SELECT * FROM goals`, `createGoal(dto)` → `INSERT INTO goals`, `updateGoal(id, dto)` → `UPDATE goals SET status WHERE id`, `deleteGoal(id)` → `DELETE FROM goals WHERE id`; map snake_case DB columns to camelCase TypeScript fields in `backend/src/goals.service.ts`
- [X] T024 [US4] Implement `GoalsController` with routes matching `contracts/openapi.yaml`: `GET /goals` (200), `POST /goals` (201), `PATCH /goals/:id` (200/404), `DELETE /goals/:id` (204/404); use `@nestjs/swagger` `@ApiTags`, `@ApiOperation`, `@ApiResponse` decorators; use `@nestjs/common` `NotFoundException` for 404s in `backend/src/goals/goals.controller.ts`
- [X] T025 [US4] Create `GoalsModule` that provides and exports `GoalsService` and declares `GoalsController` in `backend/src/goals/goals.module.ts`
- [X] T026 [US4] Update `AppModule` to import `GoalsModule` in `backend/src/app.module.ts`
- [X] T027 [US4] Configure `main.ts` with `app.enableCors()`, global `ValidationPipe({ whitelist: true, transform: true })`, Swagger bootstrap using `DocumentBuilder` as shown in research.md section 3 (title "Do It — Goal Tracker API", version "1.0.0"), `SwaggerModule.setup('api/docs', app, document)`, and `app.listen(process.env.PORT ?? 3001)` in `backend/src/main.ts`
- [X] T028 [US4] Implement `ApiStorageAdapter` that calls the NestJS REST API using `fetch`: `listGoals()` → `GET /goals`, `createGoal(input)` → `POST /goals`, `updateGoal(id, input)` → `PATCH /goals/:id`, `deleteGoal(id)` → `DELETE /goals/:id`; base URL read from constructor parameter (provided by factory.ts as `process.env.NEXT_PUBLIC_API_URL`) in `frontend/src/lib/storage/api-storage-adapter.ts`

**Checkpoint**: Full app functional in both demo (localStorage) and production (PostgreSQL via NestJS) modes.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Edge cases, design fidelity, and final validation against quickstart.md.

- [X] T029 [P] Add localStorage unavailability error handling in `frontend/src/lib/storage/local-storage-adapter.ts`: wrap all `localStorage` calls in try/catch; if `localStorage` is not accessible (e.g., private browsing restrictions), surface a descriptive error message in the UI by throwing a typed `StorageUnavailableError` that page.tsx can catch and display
- [X] T030 [P] Add overdue-goal edge case label: update `daysLabel()` in `frontend/src/lib/date-utils.ts` to return `"X days overdue"` for negative values (already specified in research.md section 2) — verify the `GoalCard` urgency highlight activates for overdue goals (daysRemaining < 0 satisfies `<= 3`)
- [X] T031 [P] Add mobile-responsive layout to `frontend/src/app/page.tsx`: change the two-column grid to stack vertically on small screens (`grid-cols-1 md:grid-cols-2`) so the app is usable at ≥ 320px viewport width per plan.md constraint
- [X] T032 Run quickstart.md validation: follow demo mode steps (cd frontend, npm install, cp .env.example .env.local, npm run dev), verify the app loads at localhost:3000 in demo mode with no network errors; then follow production mode steps, verify Swagger UI accessible at localhost:3001/api/docs

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 completion — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Phase 2 — no dependencies on other user stories
- **US2 (Phase 4)**: Depends on Phase 2 — no dependencies on other user stories; integrates with US1's page.tsx
- **US3 (Phase 5)**: Depends on US1 (GoalColumn exists) — builds on US1 components
- **US4 (Phase 6)**: Depends on Phase 2 (types.ts, factory.ts) — independent of US1/US2/US3
- **Polish (Phase 7)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — No dependencies on other stories
- **US2 (P2)**: Can start after Phase 2 — Adds to US1's page.tsx but is independently testable
- **US3 (P3)**: Can start after US1 — Reuses GoalColumn; independently testable
- **US4 (P4)**: Can start after Phase 2 — Entire NestJS backend + ApiStorageAdapter is independent

### Within Each User Story

- Types and utilities before components
- Components before page integration
- Core implementation before wiring callbacks

### Parallel Opportunities

- T003 and T004 (env examples) can run in parallel
- T006, T008 (date-utils, layout.tsx) can run in parallel after T005 and T007 respectively
- T020, T021, T022 (entity, DTOs) can all run in parallel
- T018 and T019 can run in parallel (readonly GoalColumn + dashboard integration are independent)
- T029, T030, T031 (polish tasks) can all run in parallel

---

## Parallel Example: Phase 2 (Foundational)

```
# After T005 (types.ts), these can run in parallel:
Task T006: Implement date utilities in frontend/src/lib/date-utils.ts
Task T008: Set up layout.tsx with Plus Jakarta Sans font

# After T007 (globals.css), T009 (shadcn install) can proceed independently:
Task T009: Install shadcn/ui components in frontend/src/components/ui/

# After T005, T010 and T011 can proceed in parallel:
Task T010: Implement LocalStorageAdapter
Task T011: Implement storage factory (createStorageAdapter)
```

## Parallel Example: US4 (Phase 6)

```
# T020, T021, T022 can all run in parallel (different files, no cross-deps):
Task T020: Create Goal entity in backend/src/goals/entities/goal.entity.ts
Task T021: Create CreateGoalDto in backend/src/goals/dto/create-goal.dto.ts
Task T022: Create UpdateGoalDto in backend/src/goals/dto/update-goal.dto.ts
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1 (view + manage active goals in demo mode)
4. **STOP and VALIDATE**: Load app in demo mode with pre-seeded localStorage data
5. Deploy/demo if ready — core goal management works

### Incremental Delivery

1. Setup + Foundational → Foundation ready (localStorage, types, design tokens, date utils)
2. Add US1 → Test independently → Demo (active goals visible, complete/delete works)
3. Add US2 → Test independently → Demo (users can now create goals)
4. Add US3 → Test independently → Demo (completed goals visible in right column)
5. Add US4 → Test independently → Deploy to production (PostgreSQL + NestJS backend live)
6. Polish → Final validation against quickstart.md

### Parallel Team Strategy

With multiple developers, after Phase 2:

- **Developer A**: US1 (GoalCard, GoalColumn, dashboard)
- **Developer B**: US2 (AddGoalModal, Add Goal button)
- **Developer C**: US4 (NestJS backend: entity, DTOs, service, controller, module, main.ts)
- **Developer D**: US3 (readonly GoalColumn, completed column integration)

US3 should wait for Developer A to finish GoalColumn (T013) before starting T018.

---

## Notes

- **No tests** — Constitution Principle VII; no test files, no test frameworks, no test tasks
- **[P]** tasks operate on different files with no incomplete dependencies — safe to parallelize
- **[Story]** label maps every task to a specific user story for traceability
- Commit after each task or logical group for easy rollback
- Stop at each checkpoint to validate the story independently before proceeding
- Demo mode must remain fully offline — `LocalStorageAdapter` must never make network requests
- All mutations must reflect in the UI without `window.location.reload()` or router navigation
