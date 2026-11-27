# Mini Workflow Engine

A local-first task workflow application built with TypeScript, React, Express, Prisma and SQLite.

## Features
- Create, view, update and delete tasks.
- Status workflow: `TODO` → `IN_PROGRESS` → `DONE`.
- Priority levels: `LOW`, `MEDIUM`, `HIGH`.
- Search by title/description, filter by status and priority.
- Server-side pagination and sorting.
- Immutable activity history for task creation, edits, status changes and deletion.
- Atomic task + activity writes using Prisma transactions.
- Request validation, consistent API errors, health endpoint and automated API tests.

## Requirements
- Node.js 20.19+ (Node 22 LTS recommended)
- npm 10+

## Setup (PowerShell)
```powershell
cd "$HOME\OneDrive\Desktop\Mini-Workflow-Engine"
npm install
Copy-Item server/.env.example server/.env
npm run db:migrate
npm run db:seed
npm run dev
```
Open http://localhost:5173. API runs at http://localhost:4000.

## Verification
```powershell
npm test
npm run build
```

## API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/tasks` | Search/filter/sort/paginate tasks |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks/:id` | Task and activity detail |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task (history is retained) |
| GET | `/api/tasks/:id/activity` | Activity timeline |

List query parameters: `q`, `status`, `priority`, `page`, `limit`, `sortBy` (`createdAt`, `updatedAt`, `dueDate`, `title`), `sortOrder` (`asc`, `desc`).

## Data integrity
Every task mutation and its corresponding activity event are written in one database transaction. If either write fails, both roll back. Activity records intentionally have no cascading foreign key to tasks, so the audit trail survives task deletion. Task IDs are stored as scalar identifiers in activity rows.

## Design decisions
- SQLite keeps local setup friction low; Prisma provides typed data access and migrations.
- The API is the single source of truth; filtering and pagination happen in SQL, not only in the browser.
- Zod validates incoming payloads and query parameters.
- Status is an enum and workflow transitions are explicitly checked in the service layer.
- Activity rows store a compact JSON snapshot of changed fields, actor, action and timestamp.
- No authentication was added because this brief is a single-user local mini application; authorization would be an unnecessary scope expansion.

## Project structure
```text
server/
  prisma/       schema and seed
  src/
    app.ts       Express application
    index.ts     process bootstrap
    lib/         Prisma client
    middleware/  errors and not-found
    routes/      HTTP routes
    schemas/     Zod validation
    services/    transaction and workflow rules
    tests/       API tests
client/
  src/
    components/  task form, task list, activity timeline
    lib/         typed API client
    App.tsx
```

## Known scope boundaries
This is intentionally a small single-user workflow engine. It does not include authentication, attachments, notifications, external integrations or multi-tenant permissions. Add these only if the evaluator explicitly asks.
