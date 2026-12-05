import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';

export const app = express();

app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
  }),
);
app.use(express.json());

app.get('/api/v1/health', (_req, res) => {
  res.json({ data: { status: 'ok' } });
});

// Phase 1 scaffold note:
// - /api/v1/suggestions/mine must be registered before /api/v1/suggestions/:id.
// - Anonymous author data must be stripped by one shared serializer.
// - helmet, rate limiting, bcrypt, and multer limits are planned for Phase 2/3.
