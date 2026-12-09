import { Router } from 'express';
import { prisma } from '../utils/prisma.js';
import { asyncHandler } from '../utils/http.js';
import { authenticate, requireRole } from '../middleware/auth.js';

export const adminRouter = Router();

adminRouter.use(authenticate, requireRole('ADMIN'));

adminRouter.get(
  '/analytics',
  asyncHandler(async (_req, res) => {
    const now = new Date();
    const since7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const since30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [total, byStatus, byCategory, byDepartment, last7, last30, resolved] = await Promise.all([
      prisma.suggestion.count(),
      prisma.suggestion.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.suggestion.groupBy({ by: ['category'], _count: { _all: true } }),
      prisma.department.findMany({
        select: { id: true, name: true, _count: { select: { suggestions: true } } },
        orderBy: { name: 'asc' },
      }),
      prisma.suggestion.count({ where: { createdAt: { gte: since7 } } }),
      prisma.suggestion.count({ where: { createdAt: { gte: since30 } } }),
      prisma.suggestion.findMany({ where: { status: 'RESOLVED' }, select: { createdAt: true, updatedAt: true } }),
    ]);

    const statusCounts = Object.fromEntries(byStatus.map((r) => [r.status, r._count._all]));
    const categoryCounts = Object.fromEntries(byCategory.map((r) => [r.category, r._count._all]));
    const avgResolutionDays = resolved.length
      ? Number((resolved.reduce((sum, s) => sum + (s.updatedAt - s.createdAt) / 86400000, 0) / resolved.length).toFixed(1))
      : 0;

    return res.json({
      data: {
        totals: {
          suggestions: total,
          last7Days: last7,
          last30Days: last30,
          resolved: statusCounts.RESOLVED ?? 0,
          pending: statusCounts.PENDING ?? 0,
        },
        byStatus: statusCounts,
        byCategory: categoryCounts,
        byDepartment: byDepartment.map((d) => ({ id: d.id, name: d.name, count: d._count.suggestions })),
        avgResolutionDays,
        generatedAt: now.toISOString(),
      },
    });
  }),
);
