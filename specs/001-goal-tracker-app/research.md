# Research: Do It — Goal Tracking App

**Branch**: `001-goal-tracker-app` | **Date**: 2026-05-08

---

## 1. Tailwind CSS v4 `@theme` with Next.js + shadcn/ui

**Decision**: Use Tailwind CSS v4 with the `@theme` directive in `globals.css` to define the "Radiant Editorial" orange palette. shadcn/ui CLI supports Tailwind v4 as of its 2025 releases.

**How it works**:
- In Tailwind v4, `tailwind.config.js` is replaced by CSS-native configuration inside `globals.css`.
- The `@theme` block defines design tokens as CSS custom properties; Tailwind generates utility classes from them automatically.
- shadcn/ui uses CSS variables (e.g. `--primary`, `--background`) which map directly into Tailwind v4's `@theme` namespace.

**Canonical `globals.css` setup**:
```css
@import "tailwindcss";

@theme {
  /* "Radiant Editorial" orange palette */
  --color-background:    #FFF8F0;   /* warm cream */
  --color-foreground:    #1C0A00;   /* deep warm brown */
  --color-primary:       #F97316;   /* orange-500 */
  --color-primary-dark:  #EA580C;   /* orange-600 — gradient end */
  --color-primary-fg:    #FFFFFF;
  --color-secondary:     #FED7AA;   /* orange-200 */
  --color-secondary-fg:  #7C2D12;   /* orange-900 */
  --color-muted:         #FEF3E8;
  --color-muted-fg:      #92400E;
  --color-accent:        #FB923C;   /* orange-400 */
  --color-urgent:        #FEF08A;   /* yellow-200 highlight for 3-day warning */
  --color-urgent-border: #F97316;
  --color-card:          #FFFFFF;
  --color-card-fg:       #1C0A00;
  --color-border:        #FDBA74;   /* orange-300 */
  --color-ring:          #F97316;

  /* Typography */
  --font-sans: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif;

  /* Radii — rounded interactive elements */
  --radius-sm:  0.375rem;  /* 6px */
  --radius-md:  0.75rem;   /* 12px */
  --radius-lg:  1rem;      /* 16px */
  --radius-xl:  1.5rem;    /* 24px */
}
```

**shadcn/ui mapping**: Run `npx shadcn@latest init` and choose "New York" style + Tailwind v4 when prompted. The CLI will write component CSS variables using the same `--color-*` namespace.

**Rationale**: Single source of truth for all design tokens in CSS; no duplication between a JS config and CSS. shadcn components use CSS variables so they inherit the palette automatically.

**Alternatives considered**:
- Tailwind v3 + `tailwind.config.js`: rejected — user explicitly requested v4 `@theme`.
- Separate CSS variables outside `@theme`: rejected — Tailwind v4 only generates utilities for variables declared inside `@theme`.

---

## 2. `date-fns` — Days Remaining Calculation

**Decision**: Use `differenceInCalendarDays` from `date-fns` v3.

**Exact import and usage**:
```typescript
import { differenceInCalendarDays } from 'date-fns';

// Returns negative when endDate is in the past (overdue)
export function daysRemaining(endDate: Date): number {
  return differenceInCalendarDays(endDate, new Date());
}

// Urgent = 3 days or fewer remaining (includes today and past-due)
export function isUrgent(endDate: Date): boolean {
  return daysRemaining(endDate) <= 3;
}

// Human-readable label
export function daysLabel(endDate: Date): string {
  const days = daysRemaining(endDate);
  if (days < 0) return `${Math.abs(days)} day${Math.abs(days) !== 1 ? 's' : ''} overdue`;
  if (days === 0) return 'Due today';
  if (days === 1) return '1 day left';
  return `${days} days left`;
}
```

**Rationale**: `differenceInCalendarDays` counts whole calendar days (not hours), matching the spec assumption. It handles past dates gracefully (returns negative). No timezone DST weirdness compared to raw millisecond math.

**Alternatives considered**:
- `differenceInDays`: rejected — uses 24-hour intervals, not calendar days; can miscount around midnight.
- Native `Date` arithmetic: rejected — error-prone with DST; `date-fns` is already a mandated dependency.

---

## 3. NestJS `@nestjs/swagger` — OpenAPI + Swagger UI

**Decision**: Use `@nestjs/swagger` for auto-generated OpenAPI spec and built-in Swagger UI.

**Installation**:
```bash
npm install @nestjs/swagger swagger-ui-express
```

**`main.ts` bootstrap**:
```typescript
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const config = new DocumentBuilder()
    .setTitle('Do It — Goal Tracker API')
    .setDescription('RESTful API for managing goals')
    .setVersion('1.0.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // Swagger UI at /api/docs
  SwaggerModule.setup('api/docs', app, document);

  // Raw OpenAPI JSON at /api/docs-json
  // (SwaggerModule.setup automatically exposes it at <path>-json)

  await app.listen(3001);
}
bootstrap();
```

**OpenAPI JSON export** (for saving the spec as a static file, e.g. in CI):
```typescript
import * as fs from 'fs';
// After SwaggerModule.createDocument:
fs.writeFileSync('./openapi.json', JSON.stringify(document, null, 2));
```

**Decorator pattern** on DTOs:
```typescript
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsDateString, MinLength } from 'class-validator';

export class CreateGoalDto {
  @ApiProperty({ example: 'Launch MVP', minLength: 1 })
  @IsString()
  @MinLength(1)
  title: string;

  @ApiProperty({ example: '2026-06-01', format: 'date' })
  @IsDateString()
  endDate: string;
}
```

**Rationale**: `@nestjs/swagger` integrates natively with NestJS decorators and `class-validator`, keeping the OpenAPI spec always in sync with the implementation. Swagger UI is served by NestJS itself — no separate documentation server needed. The raw JSON endpoint (`/api/docs-json`) allows the static `openapi.yaml` in `contracts/` to be treated as a snapshot/reference.

**Alternatives considered**:
- Hand-authoring `openapi.yaml` only: rejected — docs would drift from implementation; `@nestjs/swagger` keeps them in sync.
- `swagger-ui-react` in the frontend: rejected — documentation belongs alongside the API server, not the UI.
- `redoc`: considered as Swagger UI alternative; `SwaggerModule.setup` uses swagger-ui-express by default and meets the requirement.

---

## 4. Storage Adapter Pattern — Env-Var Controlled

**Decision**: A `StorageAdapter` TypeScript interface in the frontend `lib/storage/` module. A `createStorageAdapter()` factory function reads `NEXT_PUBLIC_STORAGE_MODE` at startup and returns the appropriate adapter.

**Interface**:
```typescript
export interface Goal {
  id: string;
  title: string;
  endDate: string;  // ISO date string YYYY-MM-DD
  status: 'active' | 'completed';
  createdAt: string; // ISO datetime string
}

export interface StorageAdapter {
  listGoals(): Promise<Goal[]>;
  createGoal(data: { title: string; endDate: string }): Promise<Goal>;
  updateGoal(id: string, data: Partial<Pick<Goal, 'status'>>): Promise<Goal>;
  deleteGoal(id: string): Promise<void>;
}
```

**Factory**:
```typescript
// lib/storage/factory.ts
import { LocalStorageAdapter } from './local-storage-adapter';
import { ApiStorageAdapter } from './api-storage-adapter';

export function createStorageAdapter(): StorageAdapter {
  const mode = process.env.NEXT_PUBLIC_STORAGE_MODE ?? 'demo';
  if (mode === 'production') {
    return new ApiStorageAdapter(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001');
  }
  return new LocalStorageAdapter();
}
```

**Environment variables**:
| Variable | Values | Description |
|----------|--------|-------------|
| `NEXT_PUBLIC_STORAGE_MODE` | `demo` (default) \| `production` | Selects storage backend |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3001` | NestJS API base URL (production only) |
| `DATABASE_URL` | `postgresql://...` | PostgreSQL connection string (backend only) |

**Rationale**: The adapter is instantiated once at app startup (or per-request in a server component). All UI components receive goals through the adapter interface — they are agnostic to whether data comes from localStorage or a REST API. This satisfies FR-011 and SC-005.

**Alternatives considered**:
- Inline `if (mode === 'demo')` branches in each component: rejected — violates Single Responsibility; scatters storage logic across the codebase.
- Next.js API routes proxying to localStorage: rejected — localStorage is browser-only; server-side API routes cannot access it.
- Context/Provider wrapping the adapter: considered — viable but adds indirection. Simpler to instantiate the adapter once in a module-level singleton and import it directly.

---

## 5. shadcn/ui Components Used

| Component | Usage |
|-----------|-------|
| `Button` | "Add Goal" button, modal submit/cancel, Delete/Complete actions |
| `Dialog` | "Add Goal" modal |
| `Checkbox` | Per-goal selection |
| `Input` | Title field in modal |
| `Label` | Form labels |
| `Badge` | Days-remaining label; urgent variant |
| `Card` | Goal item wrapper |

All installed via `npx shadcn@latest add <component>`.
