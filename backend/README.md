# Backend — Digital Suggestion Box API

Node.js + Express + Prisma (SQLite) API powering the public site and the administrator dashboard.

## Stack

- Express 4 with `helmet`, CORS, and Zod request validation
- Prisma 6 + SQLite (`backend/prisma/dev.db`)
- JWT bearer authentication with bcrypt password hashing
- TanStack Query-friendly JSON envelopes: `{ data, meta }` / `{ error: { code, message, details } }`

## Setup

```bash
npm install
copy .env.example .env
npm run prisma:generate
npm run prisma:migrate -- --name init   # only for a brand-new database
npm run prisma:seed
npm run dev                             # http://localhost:4000
```

If the database already exists, apply the checked-in migrations instead:

```bash
npx prisma migrate deploy
npm run prisma:seed
```

`npm run prisma:seed` is idempotent: it recreates the 9 departments and 25 suggestions and upserts the administrator account.

### Seeded administrator

| Field    | Value               |
| -------- | ------------------- |
| Email    | `admin@localgov.gov` |
| Password | `Admin@12345`        |

Credentials come from `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env` and are printed by the seed script.

## Environment

| Variable             | Default                  | Purpose                          |
| -------------------- | ------------------------ | -------------------------------- |
| `PORT`               | `4000`                   | API port                         |
| `CLIENT_ORIGIN`      | `http://localhost:5173`  | Allowed CORS origin(s), comma-separated |
| `DATABASE_URL`       | `file:./dev.db`          | SQLite database path             |
| `JWT_SECRET`         | dev fallback             | Token signing secret             |
| `JWT_EXPIRES_IN`     | `7d`                     | Token lifetime                   |
| `ADMIN_*`            | see above                | Seed administrator identity      |

## API

All dashboard and suggestion-management endpoints require `Authorization: Bearer <token>`.

### Auth

- `POST /api/auth/login` — `{ email, password }` → `{ data: { token, user } }`
- `GET /api/auth/me` — current administrator

### Dashboard (admin only)

- `GET /api/dashboard/stats` — totals, status counts, resolution rate, average resolution days
- `GET /api/dashboard/by-department` — suggestion counts per department
- `GET /api/dashboard/by-category` — suggestion counts per category
- `GET /api/dashboard/trend?range=7d|30d|90d` — daily submission series

### Suggestions (admin only)

- `GET /api/suggestions` — filters: `status`, `departmentId`, `category`, `search`; pagination: `page`, `limit` (max 100); sorting: `sort=newest|oldest|updated|title`
- `PATCH /api/suggestions/:id` — `{ status?, adminResponse? }` (at least one field); status changes append a `StatusLog`
- `DELETE /api/suggestions/:id` — removes the suggestion and its activity history

### Health

- `GET /api/v1/health` — `{ data: { status: "ok" } }`

## Validation and errors

- Validation failures return `400` with `error.code = "VALIDATION_ERROR"` and field details.
- Missing or invalid credentials return `401` (`INVALID_CREDENTIALS` / `UNAUTHORIZED`).
- Missing records return `404` (`NOT_FOUND`); malformed JSON returns `400` (`INVALID_JSON`).
- Unknown routes return `404 (NOT_FOUND)`.

## Scripts

| Command                    | Description                        |
| -------------------------- | ---------------------------------- |
| `npm run dev`              | Watch-mode dev server on port 4000 |
| `npm start`                | Production server                  |
| `npm run prisma:migrate`   | Create/apply a dev migration       |
| `npm run prisma:generate`  | Regenerate the Prisma client       |
| `npm run prisma:seed`      | Reseed departments, suggestions, admin |
| `npm run prisma:studio`    | Open Prisma Studio                 |
