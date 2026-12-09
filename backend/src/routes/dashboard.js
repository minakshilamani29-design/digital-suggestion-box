import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma.js';
import { asyncHandler } from '../utils/http.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validateQuery } from '../middleware/validate.js';
import { SUGGESTION_CATEGORIES, SUGGESTION_STATUSES, TREND_RANGES } from '../lib/constants.js';

export const dashboardRouter = Router();

// Dashboard is used by both officials and admins.
dashboardRouter.use(authenticate, requireRole('ADMIN', 'OFFICIAL'));

dashboardRouter.get(
  '/stats',
  asyncHandler(async (_req, res) => {
    const [total, groupedByStatus, resolvedSuggestions] = await Promise.all([
      prisma.suggestion.count(),
      prisma.suggestion.groupBy({
        by: ['status'],
        _count: { _all: true },
      }),
      prisma.suggestion.findMany({
        where: { status: 'RESOLVED' },
        select: { createdAt: true, updatedAt: true },
      }),
    ]);

    const counts = Object.fromEntries(SUGGESTION_STATUSES.map((status) => [status, 0]));
    groupedByStatus.forEach((row) => {
      counts[row.status] = row._count._all;
    });

    const resolved = counts.RESOLVED;
    const resolutionRate = total > 0 ? Number(((resolved / total) * 100).toFixed(1)) : 0;
    const avgResolutionDays =
      resolvedSuggestions.length > 0
        ? Number(
            (
              resolvedSuggestions.reduce(
                (sum, suggestion) =>
                  sum +
                  (suggestion.updatedAt.getTime() - suggestion.createdAt.getTime()) /
                    (24 * 60 * 60 * 1000),
                0,
              ) / resolvedSuggestions.length
            ).toFixed(1),
          )
        : 0;

    return res.json({
      data: {
        total,
        pending: counts.PENDING,
        inReview: counts.IN_REVIEW,
        resolved,
        rejected: counts.REJECTED,
        resolutionRate,
        avgResolutionDays,
      },
    });
  }),
);

dashboardRouter.get(
  '/by-department',
  asyncHandler(async (_req, res) => {
    const departments = await prisma.department.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        _count: { select: { suggestions: true } },
      },
    });

    return res.json({
      data: departments.map((department) => ({
        id: department.id,
        name: department.name,
        count: department._count.suggestions,
      })),
    });
  }),
);

dashboardRouter.get(
  '/by-category',
  asyncHandler(async (_req, res) => {
    const grouped = await prisma.suggestion.groupBy({
      by: ['category'],
      _count: { _all: true },
    });

    const counts = new Map(grouped.map((row) => [row.category, row._count._all]));

    return res.json({
      data: SUGGESTION_CATEGORIES.map((category) => ({
        category,
        count: counts.get(category) ?? 0,
      })),
    });
  }),
);

const trendQuerySchema = z.object({
  range: z.enum(['7d', '30d', '90d']).default('30d'),
});

dashboardRouter.get(
  '/trend',
  validateQuery(trendQuerySchema),
  asyncHandler(async (req, res) => {
    const { range } = req.validatedQuery;
    const days = TREND_RANGES[range];

    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    start.setUTCDate(start.getUTCDate() - (days - 1));

    const suggestions = await prisma.suggestion.findMany({
      where: { createdAt: { gte: start } },
      select: { createdAt: true },
    });

    const counts = new Map();
    suggestions.forEach((suggestion) => {
      const key = suggestion.createdAt.toISOString().slice(0, 10);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });

    const series = Array.from({ length: days }, (_, index) => {
      const day = new Date(start);
      day.setUTCDate(start.getUTCDate() + index);
      const date = day.toISOString().slice(0, 10);
      return { date, count: counts.get(date) ?? 0 };
    });

    return res.json({
      data: series,
      meta: {
        range,
        days,
        from: series[0]?.date ?? null,
        to: series[series.length - 1]?.date ?? null,
      },
    });
  }),
);
