# Quickstart: Do It — Goal Tracking App

**Branch**: `001-goal-tracker-app` | **Date**: 2026-05-08

---

## Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| Node.js | 20+ | `node --version` |
| npm | 10+ | Bundled with Node 20 |
| PostgreSQL | 15+ | **Production mode only** — skip for demo mode |

---

## Demo Mode (localStorage — no database required)

Demo mode stores all goals in the browser. No backend server is needed.

### 1 — Install frontend dependencies

```bash
cd frontend
npm install
```

### 2 — Configure environment

```bash
cp .env.example .env.local
# .env.local already contains: NEXT_PUBLIC_STORAGE_MODE=demo
```

### 3 — Run the frontend

```bash
npm run dev
# App available at http://localhost:3000
```

That's it. Goals persist across page refreshes via `localStorage`.

---

## Production Mode (PostgreSQL + NestJS backend)

### 1 — Provision a PostgreSQL database

Create a database and run the schema:

```sql
CREATE TABLE goals (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       VARCHAR(255) NOT NULL,
  end_date    DATE NOT NULL,
  status      VARCHAR(16) NOT NULL DEFAULT 'active'
                CHECK (status IN ('active', 'completed')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_goals_status ON goals (status);
```

### 2 — Configure and start the backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/doit
PORT=3001
```

```bash
npm run start:dev
# API available at http://localhost:3001
# Swagger UI available at http://localhost:3001/api/docs
# OpenAPI JSON at http://localhost:3001/api/docs-json
```

### 3 — Configure and start the frontend

```bash
cd frontend
npm install
cp .env.example .env.local
```

Edit `frontend/.env.local`:
```env
NEXT_PUBLIC_STORAGE_MODE=production
NEXT_PUBLIC_API_URL=http://localhost:3001
```

```bash
npm run dev
# App available at http://localhost:3000
```

---

## Environment Variables Reference

### Frontend (`frontend/.env.local`)

| Variable | Default | Values | Description |
|----------|---------|--------|-------------|
| `NEXT_PUBLIC_STORAGE_MODE` | `demo` | `demo` \| `production` | Selects storage backend |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3001` | Any URL | NestJS API base URL (production only) |

### Backend (`backend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `PORT` | No (default: 3001) | Port for the NestJS server |

---

## API Documentation

When the backend is running in production mode:

| URL | Description |
|-----|-------------|
| `http://localhost:3001/api/docs` | Interactive Swagger UI |
| `http://localhost:3001/api/docs-json` | Raw OpenAPI JSON spec |

The static OpenAPI contract is also available at:
```
specs/001-goal-tracker-app/contracts/openapi.yaml
```

---

## Project Scripts

### Frontend

```bash
npm run dev        # Start Next.js dev server (port 3000)
npm run build      # Production build
npm run start      # Start production build
npm run lint       # ESLint check
```

### Backend

```bash
npm run start:dev  # Start NestJS with hot reload (port 3001)
npm run build      # Compile TypeScript
npm run start:prod # Run compiled output
npm run lint       # ESLint check
```

---

## Design System

The app uses the **"Radiant Editorial" orange** design system:

- **Typography**: Plus Jakarta Sans (loaded from Google Fonts in `layout.tsx`)
- **Colors**: Warm cream background (`#FFF8F0`), orange primary (`#F97316`)
- **Urgent highlight**: Yellow background (`#FEF08A`) for goals ≤ 3 days from deadline
- **Buttons**: Orange-to-orange-dark gradient for primary actions
- **Corners**: Rounded (`--radius-lg: 1rem`) throughout

Color tokens are defined in `frontend/src/app/globals.css` inside the Tailwind v4 `@theme` block.

---

## Adding shadcn Components

Install new shadcn/ui components from the `frontend/` directory:

```bash
cd frontend
npx shadcn@latest add button dialog checkbox input label badge card
```
