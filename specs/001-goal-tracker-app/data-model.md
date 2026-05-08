# Data Model: Do It — Goal Tracking App

**Branch**: `001-goal-tracker-app` | **Date**: 2026-05-08

---

## Entities

### `Goal`

The sole domain entity. Represents a single user objective.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | `string` (UUID v4) | Yes | Unique identifier, generated on creation |
| `title` | `string` | Yes | Goal description; min 1 char, max 255 chars |
| `endDate` | `string` (ISO 8601 date) | Yes | Target completion date `YYYY-MM-DD`; no time component |
| `status` | `'active' \| 'completed'` | Yes | Lifecycle state; default `'active'` on creation |
| `createdAt` | `string` (ISO 8601 datetime) | Yes | Creation timestamp; set once on creation, immutable |

**Derived (runtime only, never persisted)**:

| Derived Field | Source | Description |
|---------------|--------|-------------|
| `daysRemaining` | `differenceInCalendarDays(endDate, today)` | Positive = future; 0 = today; negative = overdue |
| `isUrgent` | `daysRemaining <= 3` | `true` when 3 days or fewer remain (including overdue) |

---

## Validation Rules

| Field | Rule | Error |
|-------|------|-------|
| `title` | Non-empty string, 1–255 chars | "Title is required" |
| `endDate` | Valid ISO date string; may be past | "End date is required" |
| `status` | Must be `'active'` or `'completed'` | 422 Unprocessable Entity |

**Note on past end dates**: The spec explicitly allows goals to be created with past end dates (they appear highlighted as urgent immediately). No validation error is raised for past dates.

---

## State Transitions

```
         [Create]
            │
            ▼
         active ──── [Mark Complete] ──▶ completed
            │
            └──── [Delete] ──▶ (removed permanently)
```

- `active → completed`: triggered by "Mark Complete" action; persisted via `PATCH /goals/:id` `{ status: 'completed' }` or localStorage update.
- `completed → active`: **not supported** in this version (spec assumption: completed goals are read-only).
- **Delete**: available from `active` state only (completed goals in the right column have no delete action per spec).

---

## PostgreSQL Schema

```sql
CREATE TABLE goals (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       VARCHAR(255) NOT NULL,
  end_date    DATE NOT NULL,
  status      VARCHAR(16) NOT NULL DEFAULT 'active'
                CHECK (status IN ('active', 'completed')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for the two list queries (active goals, completed goals)
CREATE INDEX idx_goals_status ON goals (status);
```

**Field mapping** (snake_case DB ↔ camelCase TypeScript):

| DB column | TypeScript field |
|-----------|-----------------|
| `id` | `id` |
| `title` | `title` |
| `end_date` | `endDate` |
| `status` | `status` |
| `created_at` | `createdAt` |

---

## localStorage Schema

Goals are stored as a JSON array under a single key.

```
localStorage key: "doit_goals"
value: JSON.stringify(Goal[])
```

**Example value**:
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Launch MVP",
    "endDate": "2026-05-10",
    "status": "active",
    "createdAt": "2026-05-08T10:30:00.000Z"
  },
  {
    "id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
    "title": "Write design spec",
    "endDate": "2026-04-30",
    "status": "completed",
    "createdAt": "2026-04-25T08:00:00.000Z"
  }
]
```

**ID generation in demo mode**: Use `crypto.randomUUID()` (Web Crypto API, available in all modern browsers without a polyfill).

---

## TypeScript Types

```typescript
// frontend/src/lib/storage/types.ts

export type GoalStatus = 'active' | 'completed';

export interface Goal {
  id: string;
  title: string;
  endDate: string;       // "YYYY-MM-DD"
  status: GoalStatus;
  createdAt: string;     // ISO 8601 datetime
}

export interface CreateGoalInput {
  title: string;         // validated: non-empty
  endDate: string;       // validated: ISO date
}

export interface UpdateGoalInput {
  status: GoalStatus;
}

export interface StorageAdapter {
  listGoals(): Promise<Goal[]>;
  createGoal(input: CreateGoalInput): Promise<Goal>;
  updateGoal(id: string, input: UpdateGoalInput): Promise<Goal>;
  deleteGoal(id: string): Promise<void>;
}
```

---

## NestJS DTOs

```typescript
// backend/src/goals/dto/create-goal.dto.ts
export class CreateGoalDto {
  title: string;    // @IsString() @MinLength(1) @MaxLength(255)
  endDate: string;  // @IsDateString()
}

// backend/src/goals/dto/update-goal.dto.ts
export class UpdateGoalDto {
  status: 'active' | 'completed';  // @IsIn(['active','completed'])
}
```
