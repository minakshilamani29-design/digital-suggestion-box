import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma.js';
import { asyncHandler } from '../utils/http.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validateQuery } from '../middleware/validate.js';
import { SUGGESTION_STATUSES } from '../lib/constants.js';
import { serializeSuggestion } from '../modules/suggestions/suggestion.serializer.js';

export const officialRouter = Router();

officialRouter.use(authenticate, requireRole('ADMIN', 'OFFICIAL'));

function parseDays(req) {
  // Support both ?days=7|30|90 (requested) and ?range=7d|30d|90d (existing frontend)
  const q = req.query || {};
  const raw = q.days ?? q.range ?? '30';
  const map = { '7': 7, '30': 30, '90': 90, '7d': 7, '30d': 30, '90d': 90, 7: 7, 30: 30, 90: 90 };
  const days = map[raw];
  return days ?? 30;
}

async function computeStats() {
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

  // Average response time: time from creation to first official action (first status log or first reply)
  const [firstLogs, firstReplies] = await Promise.all([
    prisma.statusLog.groupBy({
      by: ['suggestionId'],
      _min: { createdAt: true },
    }),
    prisma.reply.groupBy({
      by: ['suggestionId'],
      _min: { createdAt: true },
    }),
  ]);

  const firstActionBySuggestion = new Map();
  for (const row of firstLogs) firstActionBySuggestion.set(row.suggestionId, row._min.createdAt);
  for (const row of firstReplies) {
    const prev = firstActionBySuggestion.get(row.suggestionId);
    const cur = row._min.createdAt;
    if (!prev || (cur && cur < prev)) firstActionBySuggestion.set(row.suggestionId, cur);
  }

  let avgResponseHours = 0;
  if (firstActionBySuggestion.size > 0) {
    const ids = [...firstActionBySuggestion.keys()];
    const suggestions = await prisma.suggestion.findMany({
      where: { id: { in: ids } },
      select: { id: true, createdAt: true },
    });
    const byId = new Map(suggestions.map((s) => [s.id, s.createdAt]));
    let totalHours = 0;
    let n = 0;
    for (const [id, actedAt] of firstActionBySuggestion.entries()) {
      const createdAt = byId.get(id);
      if (createdAt && actedAt) {
        totalHours += (actedAt.getTime() - createdAt.getTime()) / (60 * 60 * 1000);
        n += 1;
      }
    }
    avgResponseHours = n > 0 ? Number((totalHours / n).toFixed(1)) : 0;
  }

  return {
    total,
    pending: counts.PENDING,
    inReview: counts.IN_REVIEW,
    resolved,
    rejected: counts.REJECTED,
    resolutionRate,
    avgResolutionDays,
    avgResponseHours,
    countsByStatus: {
      PENDING: counts.PENDING,
      IN_REVIEW: counts.IN_REVIEW,
      RESOLVED: counts.RESOLVED,
      REJECTED: counts.REJECTED,
    },
  };
}

officialRouter.get(
  '/overview',
  asyncHandler(async (_req, res) => {
    const [stats, recent] = await Promise.all([
      computeStats(),
      prisma.suggestion.findMany({
        where: { status: { in: ['PENDING', 'IN_REVIEW'] } },
        orderBy: [{ status: 'asc' }, { createdAt: 'asc' }],
        take: 5,
        include: {
          department: { select: { id: true, name: true } },
          author: { select: { id: true, name: true, role: true } },
        },
      }),
    ]);

    return res.json({
      data: {
        ...stats,
        // convenient aliases
        resolvedRate: stats.resolutionRate,
        averageResponseTime: { hours: stats.avgResponseHours, days: stats.avgResolutionDays },
        recentNeedingAttention: recent.map((s) => serializeSuggestion(s)),
      },
    });
  }),
);

officialRouter.get(
  '/trend',
  asyncHandler(async (req, res) => {
    const days = parseDays(req);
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
        days,
        range: `${days}d`,
        from: series[0]?.date ?? null,
        to: series[series.length - 1]?.date ?? null,
      },
    });
  }),
);

officialRouter.get(
  '/workload',
  asyncHandler(async (_req, res) => {
    const departments = await prisma.department.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        _count: { select: { suggestions: true } },
      },
    });

    const data = departments.map((department) => ({
      id: department.id,
      name: department.name,
      count: department._count.suggestions,
      departmentId: department.id,
      departmentName: department.name,
      suggestions: department._count.suggestions,
    }));

    return res.json({ data });
  }),
);
