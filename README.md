# To-Do List

A small task tracker: a Fastify + Postgres API, a React web app, and a local UI kit. Today it can list tasks and add a task. Your job is to finish the product described in the ticket below.

## Ticket: finish the task tracker

### Requirements

1. A task can be marked done and marked not done again: `PATCH /tasks/:id` with body `{"done": boolean}` returns 200 and the updated task.
2. A task can be deleted: `DELETE /tasks/:id` returns 204; deleting an id that does not exist returns 404 `{"error":"<message>"}`. Updating an id that does not exist also returns 404.
3. A task has a `priority` of `low`, `medium` or `high`. It defaults to `medium` when not given on `POST /tasks`. Any other value (for example `urgent`) is rejected with 400.
4. A task has an optional `dueDate`. It is accepted as an ISO 8601 date-time string on `POST /tasks` and `PATCH /tasks/:id`, and returned as an ISO string, or `null` when there is none. An unparseable date is rejected with 400.
5. `GET /tasks?filter=overdue` returns only tasks that are not done and whose due date is in the past. Any other filter value returns 400. Without a filter, all tasks are returned.
6. Every task object returned by the API has the fields `id`, `title`, `done`, `priority`, `dueDate`, `createdAt`.
7. All invalid input returns 400 with `{"error":"<clear message>"}`.
8. The web app lets the user tick a task done or not done, delete a task, choose a priority and an optional due date when adding a task, and switch the list between "All" and "Overdue". Priority is shown on each task.
9. The existing tests keep passing, and new behaviour comes with tests.

### Acceptance criteria

- Creating a task without a priority returns `"priority":"medium"` and `"dueDate":null`.
- Marking a task done removes it from the overdue list even if its due date is in the past.
- A task due yesterday and not done appears under `?filter=overdue`; a task due tomorrow does not.
- `DELETE` of a task twice returns 204 then 404.
- The UI shows an empty state ("No tasks yet") and an error state, and the Overdue filter has its own empty state.
- `pnpm test`, `pnpm lint`, `pnpm typecheck` and `pnpm build` all pass.

## How to run

Requirements: Node 22 or newer, pnpm 10, Docker.

```
cp .env.example .env
pnpm install
pnpm db:up        # start Postgres 17 in Docker
pnpm db:reset     # drop, migrate and seed the database (safe to run twice)
pnpm dev          # API on http://localhost:3000, web app on http://localhost:5173
```

Other commands, all run from the repository root:

```
pnpm test
pnpm build
pnpm lint
pnpm typecheck
pnpm db:down      # stop the database
```

The database is `postgres://todo:todo@localhost:5432/todo` (see `.env.example`). The web dev server proxies `/api` to the API.

## Layout

```
apps/api         Fastify 5 API, Zod validation, Drizzle ORM and migrations, Vitest tests
apps/web         React 19 + Vite 7 + TanStack Query app, Vitest + Testing Library tests
packages/ui-kit  Local UI component package (UiProvider, Button, TextInput, Card, Badge, Stack)
docker-compose.yml  Postgres 17
```

The web app builds its screens from `ui-kit` components only.
