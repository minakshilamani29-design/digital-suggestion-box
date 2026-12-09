import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { authRouter } from './routes/auth.js';
import { dashboardRouter } from './routes/dashboard.js';
import { publicRouter } from './routes/public.js';
import { suggestionsRouter } from './routes/suggestions.js';
import { officialRouter } from './routes/official.js';
import { adminRouter } from './routes/admin.js';
import { errorHandler, notFoundHandler } from './utils/http.js';

export const app = express();

const corsOptions = {
  origin: env.clientOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.disable('x-powered-by');
app.use(helmet());
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '1mb' }));

app.get('/api/v1/health', (_req, res) => {
  res.json({ data: { status: 'ok' } });
});

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/dashboard', dashboardRouter);
app.use('/api/v1/official', officialRouter);
app.use('/api/v1/admin', adminRouter);
app.use('/api/v1/suggestions', suggestionsRouter);
app.use('/api/v1/public', publicRouter);

// Legacy mounts (kept so existing phase-1 frontend calls continue to work).
app.use('/api/public', publicRouter);
app.use('/api/auth', authRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/suggestions', suggestionsRouter);

app.use(notFoundHandler);
app.use(errorHandler);
