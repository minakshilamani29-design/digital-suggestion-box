# Backend (Phase 1 scaffold)

Node.js + Express + Prisma + SQLite foundation for the Digital Suggestion Box API.

## Phase 1 status
- Express app scaffold with health endpoint (`GET /api/v1/health`)
- Prisma 6.2+ schema (SQLite) with enums and core models
- Department model + category-to-department mapping seed
- Env template

## Planned API notes (for later phases)
- `POST /api/v1/auth/register` will always create `role = CITIZEN` and ignore any role in the request body.
- `/api/v1/suggestions/mine` must be registered before `/api/v1/suggestions/:id`.
- Anonymous suggestion authors must be stripped by one shared serializer (single source of truth).
- `helmet`, rate limiting, `bcrypt` password hashing, and `multer` upload limits are planned for Phase 2/3 (not wired in Phase 1).

## Setup
```bash
npm install
copy .env.example .env
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed
npm run dev
```
