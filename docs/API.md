# API Contract

All endpoints are prefixed with `/api`. JSON request and response bodies use camelCase.

## Task object
`id`, `title`, `description`, `status`, `priority`, `dueDate`, `createdAt`, `updatedAt`.

## List
`GET /tasks?q=design&status=TODO&priority=HIGH&page=1&limit=10&sortBy=updatedAt&sortOrder=desc`

Response: `{ "items": [], "pagination": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 } }`.

## Create
`POST /tasks` body: `{ "title": "Review schema", "description": "Check indexes", "priority": "HIGH" }`.
Returns 201 `{ "item": task }`.

## Update
`PATCH /tasks/:id` accepts any non-empty subset of task fields. Returns 200 `{ "item": task }`.

## Detail and history
`GET /tasks/:id` returns `{ "item": task, "activity": [] }`.
`GET /tasks/:id/activity` returns `{ "items": [] }`.

## Delete
`DELETE /tasks/:id` returns `{ "message": "Task deleted", "item": task }`. Activity history is retained.

## Errors
400 invalid input/query; 404 unknown task/route; 422 invalid workflow transition; 500 unexpected server error.
