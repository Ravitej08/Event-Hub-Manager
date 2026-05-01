# College Event Portal

A production-ready institutional web app for Chanakya University to manage academic and cultural events.

## Architecture

**Monorepo (pnpm workspaces)** with the following packages:

| Package | Path | Description |
|---|---|---|
| `@workspace/college-event-portal` | `artifacts/college-event-portal` | React+Vite frontend (port 25811, preview at `/`) |
| `@workspace/api-server` | `artifacts/api-server` | Express 5 backend (port 8080, prefix `/api`) |
| `@workspace/db` | `lib/db` | Drizzle ORM + PostgreSQL |
| `@workspace/api-spec` | `lib/api-spec` | OpenAPI spec + Orval codegen config |
| `@workspace/api-client-react` | `lib/api-client-react` | Orval-generated React Query hooks |
| `@workspace/api-zod` | `lib/api-zod` | Orval-generated Zod schemas |

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, shadcn/ui, wouter, TanStack Query, Zustand, Recharts, react-hook-form + zod
- **Backend**: Express 5, Drizzle ORM, pino logger
- **Database**: PostgreSQL (Replit managed)
- **Codegen**: Orval (from OpenAPI spec → React Query hooks + Zod schemas)

## Database Schema (Drizzle)

Tables: `schools`, `categories`, `roles`, `portal_users`, `portal_events`, `competitions`, `participants`, `event_participants`, `event_results`

Table prefix `portal_` is used for `users` and `events` to avoid conflicts with reserved names.

## Role-Based Access

Three roles with hardcoded demo credentials:
- **Admin** (`ad123` / `ad123`): Analytics dashboard with charts, leaderboard, metrics
- **Coordinator** (`coord123` / `coord123`): Event management (create/edit events + competitions, shareable links)
- **Student** (`cu123` / `cu123`): View completed events and results

## Key Features

1. **DB-backed storage**: All participants and registrations stored in PostgreSQL (not localStorage)
2. **Shareable registration links**: Auto-generated UUID token per event at `/register/:token`
3. **Competitions**: Each event can have multiple competitions with mode (Solo/Group), team size, prizes
4. **Real-time polling**: Participant list polls every 15 seconds for new registrations
5. **Back navigation**: Present on all authenticated pages
6. **Analytics**: Full analytics API with charts, leaderboard, school/category breakdowns

## API Routes

```
POST /api/auth/login
GET  /api/analytics
GET  /api/events
POST /api/events
GET  /api/events/:id
PATCH /api/events/:id
GET  /api/events/token/:token
GET  /api/events/:id/participants
GET  /api/events/:id/results
POST /api/events/:id/results
GET  /api/events/:id/competitions
POST /api/events/:id/competitions
PATCH /api/events/:id/competitions/:competitionId
DELETE /api/events/:id/competitions/:competitionId
POST /api/register/:token
GET  /api/schools
GET  /api/categories
```

## Seeding

To reset and reseed the database:
```bash
pnpm --filter @workspace/db run seed
```

## Codegen

To regenerate API hooks from the OpenAPI spec:
```bash
pnpm --filter @workspace/api-spec run codegen
```

## Design

Dark academic theme: near-black backgrounds, amber/gold accents, Space Grotesk + Space Mono typography. Institutional, professional, dense-but-organized layout.
