import { Router } from 'express';
import { prisma } from '../utils/prisma.js';
import { asyncHandler } from '../utils/http.js';

export const publicRouter = Router();

/**
 * Aggregate homepage data. Deliberately exposes counts and department
 * descriptors only — never suggestion text or submitter details.
 */
publicRouter.get(
  '/overview',
  asyncHandler(async (_req, res) => {
    const [total, resolved, departmentRows] = await Promise.all([
      prisma.suggestion.count(),
      prisma.suggestion.count({ where: { status: 'RESOLVED' } }),
      prisma.department.findMany({
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          description: true,
          wardArea: true,
          _count: { select: { suggestions: true } },
        },
      }),
    ]);

    res.set('Cache-Control', 'public, max-age=60');
    res.json({
      data: {
        stats: {
          total,
          resolved,
          departments: departmentRows.length,
        },
        departments: departmentRows.map((department) => ({
          id: department.id,
          name: department.name,
          description: department.description,
          wardArea: department.wardArea,
          suggestionCount: department._count.suggestions,
        })),
      },
    });
  }),
);
