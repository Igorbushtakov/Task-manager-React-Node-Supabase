# Task Manager

A team task manager with sign-up, sign-in and password reset.

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, React Hook Form + Zod
- **Backend:** Node.js, Express 5, TypeScript, Zod
- **Auth and database:** Supabase (Auth + Postgres with row level security)

## Features

**Authentication**

- Register, sign in, sign out, forgot password and reset password (Supabase Auth)
- Session restore on reload and automatic token refresh
- Guarded routes: guests are sent to the login page and returned to where they were headed

**Tasks**

- Three views with live counters: **Active**, **Overdue** and **Done**
- Create, edit and delete tasks: title, description, deadline (date and time), priority, assignee
- Change status inline, or for many selected tasks at once
- Search by keywords, filter by status, priority, assignee and due date range
- Server-side sorting and pagination
- Filters, sorting and page size are remembered per view in the browser
- Deadline hints: overdue, due today, due soon
- Unfinished-task counter in the sidebar, light and dark theme, responsive layout

**Who sees what**

A task is visible to the person who created it (the reporter) and the person it is assigned to. Both can edit it; only the reporter can delete it. Every signed-in user can see the list of people, so that tasks can be assigned.

## How it fits together

```
React app ──(Supabase Auth: sign in, get access token)──▶ Supabase
    │
    └──(REST + Bearer token)──▶ Express API ──(same token)──▶ Supabase Postgres (RLS)
```

1. The React app signs users in with Supabase Auth directly and receives an access token (JWT).
2. It calls the Express API with that token in the `Authorization` header.
3. Express verifies the token, validates the request, and queries Postgres **as that user**.
4. Row level security in Postgres decides which rows the user may read or change.

The API uses only the public (anon) key plus the caller's token. It never holds the service role key, so even a bug in the API cannot expose another user's tasks.

## Project structure

```
client/                      React app
  src/
    api/                     API calls (tasks, users)
    components/              Shared UI and the app layout
    features/auth/           Auth provider, route guards, auth pages
    features/tasks/          Tasks page, table, filters, modal, table state
    hooks/, lib/, pages/
server/                      Express API
  src/
    config/                  Environment validation
    lib/                     Supabase clients, HTTP errors
    middleware/              Auth and error handling
    modules/tasks/           Routes, validation schemas, queries
    modules/users/           Profile and people routes
supabase/migrations/         Database schema, triggers and security policies
```

## Getting started

You need Node.js 22 or newer, [pnpm](https://pnpm.io) and a free [Supabase](https://supabase.com) project.

### 1. Create the database

In the Supabase dashboard open **SQL Editor**, paste the contents of
[`supabase/migrations/20261202000000_init.sql`](supabase/migrations/20261202000000_init.sql) and run it.

It creates the `profiles` and `tasks` tables, a trigger that creates a profile for every new user, and the security policies.

### 2. Configure Supabase Auth

In **Authentication → URL Configuration**:

- **Site URL:** `http://localhost:5180`
- **Redirect URLs:** add `http://localhost:5180/**`

For local development you may also turn off **Confirm email** under **Authentication → Sign In / Providers → Email**, so new accounts can sign in straight away.

### 3. Add environment variables

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Fill in both files with the project URL and the public (anon / publishable) key from **Project Settings → API**.

| File          | Variable                 | Value                                         |
| ------------- | ------------------------ | --------------------------------------------- |
| `server/.env` | `SUPABASE_URL`           | Project URL                                   |
| `server/.env` | `SUPABASE_ANON_KEY`      | Public anon / publishable key                 |
| `server/.env` | `CLIENT_ORIGIN`          | `http://localhost:5180`                       |
| `server/.env` | `PORT`                   | `4000`                                        |
| `client/.env` | `VITE_SUPABASE_URL`      | Project URL                                   |
| `client/.env` | `VITE_SUPABASE_ANON_KEY` | Public anon / publishable key                 |
| `client/.env` | `VITE_API_URL`           | `/api/v1` (uses the Vite proxy in development) |

### 4. Install and run

```bash
pnpm install
pnpm dev
```

The app opens at http://localhost:5180 and the API runs at http://localhost:4000.

## Scripts

| Command          | What it does                                |
| ---------------- | ------------------------------------------- |
| `pnpm dev`       | Runs the client and the API in watch mode   |
| `pnpm build`     | Type-checks and builds both                 |
| `pnpm typecheck` | Type-checks both                            |
| `pnpm test`      | Runs unit tests (Vitest) for both           |

## API

All routes are under `/api/v1` and require `Authorization: Bearer <Supabase access token>`.

| Method   | Path                 | Description                              |
| -------- | -------------------- | ---------------------------------------- |
| `GET`    | `/me`                | The signed-in user's profile             |
| `PATCH`  | `/me`                | Update the profile name                  |
| `GET`    | `/users`             | People a task can be assigned to         |
| `GET`    | `/tasks`             | List tasks (see query parameters below)  |
| `GET`    | `/tasks/count`       | Counters for the three views             |
| `POST`   | `/tasks`             | Create a task                            |
| `PUT`    | `/tasks/:id`         | Update a task                            |
| `PATCH`  | `/tasks/:id/status`  | Change the status of one task            |
| `PATCH`  | `/tasks/bulk/status` | Change the status of up to 100 tasks     |
| `DELETE` | `/tasks/:id`         | Delete a task (reporter only)            |

`GET /health` answers without a token.

**`GET /tasks` query parameters**

| Parameter              | Example               | Notes                                                              |
| ---------------------- | --------------------- | ------------------------------------------------------------------ |
| `tab`                  | `active`              | `active`, `overdue` or `done`                                      |
| `page`, `per_page`     | `1`, `20`             | `per_page` up to 100                                               |
| `sort`                 | `due_at-asc`          | Fields: `title`, `status`, `priority`, `due_at`, `created_at`, `completed_at` |
| `keywords`             | `report,q4`           | Comma separated; each must appear in the title or description      |
| `statuses`             | `open,in_progress`    | Narrowed to the statuses the view allows                           |
| `priorities`           | `high,medium`         |                                                                    |
| `assignees`            | `<uuid>,<uuid>`       |                                                                    |
| `due_from`, `due_to`   | `2026-12-01T00:00:00Z` | ISO 8601 date-times                                               |

## License

MIT
