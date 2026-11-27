# High-Level Design — Mini Workflow Engine

## Context
A single-user local task tracker. The React client calls a JSON REST API. The Express service validates requests, applies workflow rules and uses Prisma to persist records in SQLite.

## Components
1. **React UI** — task creation/editing, list, search, filters, pagination and activity detail.
2. **Express API** — HTTP boundary, CORS/security headers, route handlers and centralized error handling.
3. **Task service** — workflow transitions and transaction boundaries.
4. **Prisma ORM** — typed SQL access and migration management.
5. **SQLite** — durable local relational storage.

## Main write sequence
For create/update/delete, the service starts a Prisma transaction. It reads current state when needed, applies the task mutation and writes the corresponding activity record. The transaction commits only if every operation succeeds. Otherwise all writes roll back.

## Data model
- `Task`: current mutable state.
- `Activity`: append-only event record containing task ID, action, human-readable message, JSON changes and timestamp. It intentionally has no cascading relation to Task so deletion does not erase audit history.

## API conventions
- `GET /api/tasks`: SQL-side filtering, sorting and pagination.
- `POST /api/tasks`: 201 on success.
- `GET /api/tasks/:id`: 404 when absent.
- `PATCH /api/tasks/:id`: partial update; 400 for invalid payload; 422 for invalid workflow transition.
- `DELETE /api/tasks/:id`: delete task while retaining history.
- `GET /api/tasks/:id/activity`: newest-first history.
- Errors use `{ "error": { "code": "...", "message": "..." } }`.

## Trade-offs
SQLite is chosen for zero-service local setup and is adequate for this small assignment. PostgreSQL can replace it with a datasource/provider change and migration review. Authentication and multi-tenancy are intentionally excluded because the brief describes a local personal task manager.
