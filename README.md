# Digital Suggestion Box

A full-stack web app for collecting and managing community suggestions. Citizens can submit and track suggestions; officials/admins can triage, respond, and update status.

**Stack**
- Backend: Node.js, Express, Prisma, PostgreSQL
- Frontend: React (Vite), Tailwind CSS, React Router, TanStack Query
- Auth: JWT (bcrypt passwords)
- Image uploads: Cloudinary (optional)

## Project structure

```
backend/    Express + Prisma API (base: /api/v1)
frontend/   React SPA
```

## Local setup

### Prerequisites
- Node.js 18+ (20+ recommended)
- A PostgreSQL database (local or hosted)

### 1) Install dependencies

From the repo root:

```bash
npm run setup
```

Or install each app:

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2) Configure environment variables

Create `backend/.env` (see `backend/.env.example`):

```env
PORT=4000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DB_NAME?schema=public"

JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d

# Optional: enables photo uploads for suggestions
CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME
MAX_UPLOAD_SIZE_MB=5
```

Create `frontend/.env` (see `frontend/.env.example`):

```env
VITE_API_URL=http://localhost:4000/api/v1
```

### 3) Set up the database

```bash
cd backend
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
```

For local schema iteration (development), you can also use:

```bash
npm run prisma:migrate
```

### 4) Run locally

From the repo root (starts backend + frontend together):

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:4000 (health: `GET /api/v1/health`)

## Demo accounts (seeded)

Password for all: `Demo@1234`

| Role     | Email               | Notes |
|----------|---------------------|-------|
| Admin    | `admin@demo.com`    | Full admin access |
| Official | `official@demo.com` | Assigned to Public Works Department |
| Citizen  | `citizen@demo.com`  | Can submit/track suggestions |

## Environment variables

### Backend (`backend/.env`)

| Variable | Required | Description |
|---|---|---|
| `PORT` | no | API port (default `4000`; hosting platforms usually set this) |
| `NODE_ENV` | no | `development` / `production` |
| `CLIENT_URL` | yes (prod) | Allowed CORS origin(s), comma-separated (e.g. `https://app.example.com`) |
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `JWT_SECRET` | yes (prod) | Secret used to sign JWTs (use a long random value) |
| `JWT_EXPIRES_IN` | no | Token expiry (default `7d`) |
| `CLOUDINARY_URL` | no | Enables image uploads; if unset, photo upload is disabled gracefully |
| `MAX_UPLOAD_SIZE_MB` | no | Max image size in MB (default `5`) |

`CLIENT_ORIGIN` is also accepted as a backward-compatible alias for `CLIENT_URL`.

### Frontend (`frontend/.env`)

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | yes | API base URL, e.g. `https://your-api.onrender.com/api/v1` (defaults to `http://localhost:4000/api/v1`) |

## Deployment

### Backend (Render / Railway / similar)

1. Create a managed PostgreSQL database and copy its connection string.
2. Create a new Web Service from this repo with:
   - **Root directory:** `backend`
   - **Build command:** `npm install && npx prisma generate && npx prisma migrate deploy`
   - **Start command:** `npm start`
3. Set environment variables: `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL=https://<your-frontend-domain>`, and optionally `CLOUDINARY_URL`.
4. (One-time) Seed demo data if desired: run `npm run prisma:seed` against the deployed environment.

Notes:
- The server listens on `process.env.PORT`.
- Photo uploads require `CLOUDINARY_URL`. Without it, suggestions can still be created (image upload returns a clear `503`).

### Frontend (Vercel)

1. Import the repo in Vercel.
2. Set **Root Directory** to `frontend`.
3. Build settings (Vite defaults): build `npm run build`, output `dist`.
4. Set env var `VITE_API_URL` to your deployed API base (e.g. `https://<your-backend>/api/v1`).
5. Deploy. `frontend/vercel.json` includes an SPA rewrite so routes like `/login` work on refresh.

## Useful scripts

From repo root:
- `npm run dev` — run backend + frontend together
- `npm run setup` — install backend + frontend deps

Backend (`backend/`):
- `npm run dev` — start API with watch
- `npm start` — start API
- `npm run prisma:deploy` — apply migrations (production)
- `npm run prisma:seed` — seed demo data

Frontend (`frontend/`):
- `npm run dev` — Vite dev server
- `npm run build` — production build
