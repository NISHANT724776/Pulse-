# Pulse

Pulse is a MongoDB-backed team task tracker for Gaurav Sharma's Business Analysis organization. It combines spreadsheet-style task management with role-based dashboards, task analytics, comments, notifications, import/export, and Ask Pulse â€” a task-grounded assistant.

## Included team

- Gaurav Sharma â€” AVP / Admin
- Arun Semwal â€” Lead Business Analyst
- Sumit Sharma â€” Business Analyst
- Vaibhav Kr. Singh â€” Associate Business Analyst
- Nishant Samdhia â€” Associate Business Analyst

## Run locally

```bash
pnpm install
pnpm dev
```

Open `http://127.0.0.1:3000`. When no `MONGODB_URI` is configured, Pulse runs in local fallback mode. Choose **Admin** or **Team Member** first, then use one of the seeded usernames. The initial local password is `Pulse@123`.

## Connect MongoDB Atlas

1. Create a MongoDB Atlas cluster and database user.
2. Copy `.env.example` to `.env.local`.
3. Set `MONGODB_URI`, `MONGODB_DB`, and a long random `AUTH_SECRET`.
4. Optionally set `PULSE_INITIAL_PASSWORD` before seeding.
5. Run:

```bash
pnpm seed
pnpm dev
```

The seed command creates the initial users and indexes. Passwords are stored as bcrypt hashes. Authentication uses a signed, HTTP-only session cookie. Team members receive only their own task records from the API; admins receive the full team scope.

## Initial usernames

- `gaurav.sharma` â€” Admin
- `arun.semwal`
- `sumit.sharma`
- `vaibhav.singh`
- `nishant.samdhia`

Default seed password: `Pulse@123`. Set `PULSE_INITIAL_PASSWORD` to change it before running the seed.

## Ask Pulse

Ask Pulse answers from the task data visible to the current session. Team members are restricted to their own tasks; the admin can analyze the complete team workload. It handles status summaries, blocked work, priorities, focus recommendations, completion, and due/overdue questions without sending task data to a third-party AI service.
