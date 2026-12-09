import { Router } from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { z } from 'zod';
import { prisma } from '../utils/prisma.js';
import { asyncHandler, sendError } from '../utils/http.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.js';
import { SUGGESTION_CATEGORIES, SUGGESTION_STATUSES } from '../lib/constants.js';
import { env } from '../config/env.js';
import { serializeSuggestion, serializeSuggestionList } from '../modules/suggestions/suggestion.serializer.js';

export const suggestionsRouter = Router();

const emptyToUndefined = (value) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

const optionalQueryText = (max) =>
  z.preprocess(
    emptyToUndefined,
    z.string().trim().max(max, `Must be ${max} characters or fewer.`).optional(),
  );

const listQuerySchema = z.object({
  status: z.preprocess(emptyToUndefined, z.enum(SUGGESTION_STATUSES).optional()),
  departmentId: optionalQueryText(100),
  category: z.preprocess(emptyToUndefined, z.enum(SUGGESTION_CATEGORIES).optional()),
  q: optionalQueryText(120),
  search: optionalQueryText(120),
  page: z.preprocess(
    (value) => (value === undefined || value === '' ? 1 : Number(value)),
    z.number().int().min(1).max(100000),
  ),
  limit: z.preprocess(
    (value) => (value === undefined || value === '' ? 10 : Number(value)),
    z.number().int().min(1).max(100),
  ),
  sort: z.preprocess(
    emptyToUndefined,
    z.enum(['newest', 'oldest', 'updated', 'title', 'upvotes']).default('newest'),
  ),
});

const idParamsSchema = z.object({
  id: z.string().trim().min(1).max(100),
});

const createSuggestionSchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters.').max(160),
  description: z.string().trim().min(10, 'Description must be at least 10 characters.').max(4000),
  category: z.enum(SUGGESTION_CATEGORIES, { message: 'Select a valid category.' }),
  isAnonymous: z.preprocess((v) => v === 'true' || v === true, z.boolean()).optional().default(false),
  location: z.preprocess(emptyToUndefined, z.string().trim().max(200).optional()),
  latitude: z.preprocess((v) => (v === '' || v === undefined || v === null ? undefined : Number(v)), z.number().finite().optional()),
  longitude: z.preprocess((v) => (v === '' || v === undefined || v === null ? undefined : Number(v)), z.number().finite().optional()),
});

const updateSuggestionSchema = z
  .object({
    status: z.enum(SUGGESTION_STATUSES).optional(),
    adminResponse: z.preprocess(
      (value) => (typeof value === 'string' ? value.trim() : value),
      z
        .string()
        .max(2000, 'Admin response must be 2000 characters or fewer.')
        .nullable()
        .optional(),
    ),
  })
  .refine((value) => value.status !== undefined || value.adminResponse !== undefined, {
    message: 'Provide a status or an admin response to update.',
    path: ['status'],
  });

const statusSchema = z.object({
  status: z.enum(SUGGESTION_STATUSES),
  note: z.preprocess(emptyToUndefined, z.string().trim().max(500).optional()),
  adminResponse: z.preprocess(
    (value) => (typeof value === 'string' ? value.trim() : value),
    z.string().max(2000).nullable().optional(),
  ),
});

const replySchema = z.object({
  message: z.string().trim().min(1, 'Reply message is required.').max(2000),
});

const SORT_OPTIONS = {
  newest: { createdAt: 'desc' },
  oldest: { createdAt: 'asc' },
  updated: { updatedAt: 'desc' },
  title: { title: 'asc' },
  upvotes: { upvoteCount: 'desc' },
};

if (env.cloudinaryUrl) {
  // CLOUDINARY_URL is read automatically by the SDK when present.
  cloudinary.config({ secure: true });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.maxUploadSizeMb * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!env.uploadsEnabled) {
      return cb(Object.assign(new Error('Photo uploads are not configured on this server.'), { status: 503, code: 'UPLOADS_DISABLED' }));
    }
    if (file.mimetype && file.mimetype.startsWith('image/')) return cb(null, true);
    return cb(Object.assign(new Error('Only image uploads are allowed.'), { status: 400, code: 'INVALID_FILE_TYPE' }));
  },
});

function uploadToCloudinary(file) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'digital-suggestion-box/suggestions', resource_type: 'image' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      },
    );
    stream.end(file.buffer);
  });
}

function buildWhere({ status, departmentId, category, q, search, authorId }) {
  const term = q || search;
  return {
    ...(status ? { status } : {}),
    ...(departmentId ? { departmentId } : {}),
    ...(category ? { category } : {}),
    ...(authorId ? { authorId } : {}),
    ...(term
      ? {
          OR: [
            { title: { contains: term } },
            { description: { contains: term } },
            { submitterName: { contains: term } },
            { submitterEmail: { contains: term } },
          ],
        }
      : {}),
  };
}

function pickOrderBy(sort) {
  return SORT_OPTIONS[sort] || SORT_OPTIONS.newest;
}

function mapMulterError(err, res, next) {
  if (!err) return next();
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return sendError(res, 400, 'FILE_TOO_LARGE', `Image must be ${env.maxUploadSizeMb} MB or smaller.`);
    }
    return sendError(res, 400, 'UPLOAD_ERROR', err.message);
  }
  if (err.status === 400) {
    return sendError(res, 400, err.code || 'INVALID_UPLOAD', err.message);
  }
  return next(err);
}

async function resolveDepartmentForCategory(category) {
  const mapping = await prisma.departmentCategoryMap.findUnique({
    where: { category },
    select: { departmentId: true },
  });
  return mapping?.departmentId ?? null;
}

// GET /suggestions - list (publicly readable; supports filters used by dashboard)
suggestionsRouter.get(
  '/',
  validateQuery(listQuerySchema),
  asyncHandler(async (req, res) => {
    const { status, departmentId, category, q, search, page, limit, sort } = req.validatedQuery;
    const where = buildWhere({ status, departmentId, category, q, search });

    const [items, total] = await Promise.all([
      prisma.suggestion.findMany({
        where,
        include: {
          department: { select: { id: true, name: true } },
          author: { select: { id: true, name: true, role: true } },
        },
        orderBy: pickOrderBy(sort),
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.suggestion.count({ where }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return res.json({
      data: serializeSuggestionList(items),
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  }),
);

// GET /suggestions/mine - current user's suggestions (BEFORE /:id)
suggestionsRouter.get(
  '/mine',
  authenticate,
  validateQuery(listQuerySchema),
  asyncHandler(async (req, res) => {
    const { status, departmentId, category, q, search, page, limit, sort } = req.validatedQuery;
    const where = buildWhere({ status, departmentId, category, q, search, authorId: req.user.id });

    const [items, total] = await Promise.all([
      prisma.suggestion.findMany({
        where,
        include: {
          department: { select: { id: true, name: true } },
          author: { select: { id: true, name: true, role: true } },
          _count: { select: { upvotes: true, replies: true } },
        },
        orderBy: pickOrderBy(sort),
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.suggestion.count({ where }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return res.json({
      data: serializeSuggestionList(items, { includeAuthor: true }),
      meta: { page, limit, total, totalPages, hasNextPage: page < totalPages, hasPreviousPage: page > 1 },
    });
  }),
);

// GET /suggestions/:id - detail with replies and status timeline
suggestionsRouter.get(
  '/:id',
  validateParams(idParamsSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.validatedParams;

    const suggestion = await prisma.suggestion.findUnique({
      where: { id },
      include: {
        department: { select: { id: true, name: true } },
        author: { select: { id: true, name: true, role: true } },
        replies: {
          orderBy: { createdAt: 'asc' },
          include: { author: { select: { id: true, name: true, role: true } } },
        },
        statusLogs: {
          orderBy: { createdAt: 'asc' },
          include: { changedBy: { select: { id: true, name: true, role: true } } },
        },
      },
    });

    if (!suggestion) {
      return sendError(res, 404, 'NOT_FOUND', 'Suggestion not found.');
    }

    return res.json({ data: serializeSuggestion(suggestion) });
  }),
);

// POST /suggestions - create (multipart, optional image)
suggestionsRouter.post(
  '/',
  authenticate,
  (req, res, next) => upload.single('image')(req, res, (err) => mapMulterError(err, res, next)),
  asyncHandler(async (req, res) => {
    const parsed = createSuggestionSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'Invalid suggestion payload.', {
        fields: parsed.error.flatten().fieldErrors,
      });
    }

    const { title, description, category, isAnonymous, location, latitude, longitude } = parsed.data;
    const departmentId = await resolveDepartmentForCategory(category);

    let photoUrl = null;
    if (req.file) {
      if (!env.uploadsEnabled) {
        return sendError(
          res,
          503,
          'UPLOADS_DISABLED',
          'Photo uploads are not configured on this server. Submit the suggestion without an image.',
        );
      }
      try {
        const uploaded = await uploadToCloudinary(req.file);
        photoUrl = uploaded.secure_url;
      } catch (err) {
        console.error('Cloudinary upload failed:', err);
        return sendError(res, 502, 'UPLOAD_FAILED', 'Image upload failed. Please try again.');
      }
    }

    const created = await prisma.$transaction(async (tx) => {
      const suggestion = await tx.suggestion.create({
        data: {
          title,
          description,
          category,
          status: 'PENDING',
          isAnonymous: Boolean(isAnonymous),
          photoUrl,
          location: location ?? null,
          latitude: latitude ?? null,
          longitude: longitude ?? null,
          authorId: req.user.id,
          departmentId,
          submitterName: isAnonymous ? null : (req.user.name ?? null),
          submitterEmail: isAnonymous ? null : (req.user.email ?? null),
        },
        include: {
          department: { select: { id: true, name: true } },
          author: { select: { id: true, name: true, role: true } },
        },
      });

      await tx.statusLog.create({
        data: {
          suggestionId: suggestion.id,
          fromStatus: null,
          toStatus: 'PENDING',
          note: 'Suggestion submitted.',
          changedById: req.user.id,
        },
      });

      return suggestion;
    });

    return res.status(201).json({ data: serializeSuggestion(created) });
  }),
);

// POST /suggestions/:id/upvote - toggle
suggestionsRouter.post(
  '/:id/upvote',
  authenticate,
  validateParams(idParamsSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.validatedParams;
    const suggestion = await prisma.suggestion.findUnique({ where: { id }, select: { id: true } });
    if (!suggestion) return sendError(res, 404, 'NOT_FOUND', 'Suggestion not found.');

    const existing = await prisma.upvote.findUnique({
      where: { userId_suggestionId: { userId: req.user.id, suggestionId: id } },
      select: { id: true },
    });

    let upvoted;
    let upvoteCount;

    if (existing) {
      const result = await prisma.$transaction(async (tx) => {
        await tx.upvote.delete({ where: { id: existing.id } });
        const updated = await tx.suggestion.update({
          where: { id },
          data: { upvoteCount: { decrement: 1 } },
          select: { upvoteCount: true },
        });
        return updated.upvoteCount;
      });
      upvoted = false;
      upvoteCount = Math.max(0, result);
    } else {
      const result = await prisma.$transaction(async (tx) => {
        await tx.upvote.create({ data: { userId: req.user.id, suggestionId: id } });
        const updated = await tx.suggestion.update({
          where: { id },
          data: { upvoteCount: { increment: 1 } },
          select: { upvoteCount: true },
        });
        return updated.upvoteCount;
      });
      upvoted = true;
      upvoteCount = result;
    }

    // normalize in case of drift
    if (upvoteCount < 0) {
      await prisma.suggestion.update({ where: { id }, data: { upvoteCount: 0 } });
      upvoteCount = 0;
    }

    return res.json({ data: { suggestionId: id, upvoted, upvoteCount } });
  }),
);

// PATCH /suggestions/:id/status - official/admin (writes StatusLog)
suggestionsRouter.patch(
  '/:id/status',
  authenticate,
  requireRole('ADMIN', 'OFFICIAL'),
  validateParams(idParamsSchema),
  validateBody(statusSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.validatedParams;
    const { status, note, adminResponse } = req.body;

    const existing = await prisma.suggestion.findUnique({ where: { id } });
    if (!existing) return sendError(res, 404, 'NOT_FOUND', 'Suggestion not found.');

    const updated = await prisma.$transaction(async (tx) => {
      const data = { status };
      if (adminResponse !== undefined) data.adminResponse = adminResponse ? adminResponse : null;
      if (status === 'RESOLVED' && !existing.adminResponse && note && adminResponse === undefined) {
        // don't overwrite; note goes to status log
      }

      const suggestion = await tx.suggestion.update({
        where: { id },
        data,
        include: {
          department: { select: { id: true, name: true } },
          author: { select: { id: true, name: true, role: true } },
          replies: { orderBy: { createdAt: 'asc' }, include: { author: { select: { id: true, name: true, role: true } } } },
          statusLogs: { orderBy: { createdAt: 'asc' }, include: { changedBy: { select: { id: true, name: true, role: true } } } },
        },
      });

      if (status !== existing.status || note) {
        await tx.statusLog.create({
          data: {
            suggestionId: id,
            fromStatus: existing.status,
            toStatus: status,
            note: note ?? `Status updated to ${status}.`,
            changedById: req.user.id,
          },
        });
      }

      return suggestion;
    });

    // refetch to include the new log
    const fresh = await prisma.suggestion.findUnique({
      where: { id },
      include: {
        department: { select: { id: true, name: true } },
        author: { select: { id: true, name: true, role: true } },
        replies: { orderBy: { createdAt: 'asc' }, include: { author: { select: { id: true, name: true, role: true } } } },
        statusLogs: { orderBy: { createdAt: 'asc' }, include: { changedBy: { select: { id: true, name: true, role: true } } } },
      },
    });

    return res.json({ data: serializeSuggestion(fresh) });
  }),
);

// PATCH /suggestions/:id - admin/official general update (keeps existing dashboard working)
suggestionsRouter.patch(
  '/:id',
  authenticate,
  requireRole('ADMIN', 'OFFICIAL'),
  validateParams(idParamsSchema),
  validateBody(updateSuggestionSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.validatedParams;
    const { status, adminResponse } = req.body;

    const existing = await prisma.suggestion.findUnique({ where: { id } });
    if (!existing) {
      return sendError(res, 404, 'NOT_FOUND', 'Suggestion not found.');
    }

    const data = {};
    if (status !== undefined) data.status = status;
    if (adminResponse !== undefined) {
      data.adminResponse = adminResponse ? adminResponse : null;
    }

    await prisma.$transaction(async (tx) => {
      await tx.suggestion.update({ where: { id }, data });

      if (status !== undefined && status !== existing.status) {
        await tx.statusLog.create({
          data: {
            fromStatus: existing.status,
            toStatus: status,
            suggestionId: id,
            changedById: req.user.id,
            note: 'Status updated from the dashboard.',
          },
        });
      }
    });

    const updated = await prisma.suggestion.findUnique({
      where: { id },
      include: {
        department: { select: { id: true, name: true } },
        author: { select: { id: true, name: true, role: true } },
      },
    });

    return res.json({ data: serializeSuggestion(updated) });
  }),
);

// POST /suggestions/:id/replies - official/admin
suggestionsRouter.post(
  '/:id/replies',
  authenticate,
  requireRole('ADMIN', 'OFFICIAL'),
  validateParams(idParamsSchema),
  validateBody(replySchema),
  asyncHandler(async (req, res) => {
    const { id } = req.validatedParams;
    const { message } = req.body;

    const suggestion = await prisma.suggestion.findUnique({ where: { id }, select: { id: true } });
    if (!suggestion) return sendError(res, 404, 'NOT_FOUND', 'Suggestion not found.');

    const reply = await prisma.reply.create({
      data: {
        suggestionId: id,
        authorId: req.user.id,
        message,
        isOfficial: true,
      },
      include: { author: { select: { id: true, name: true, role: true } } },
    });

    return res.status(201).json({
      data: {
        id: reply.id,
        message: reply.message,
        isOfficial: reply.isOfficial,
        createdAt: reply.createdAt,
        authorId: reply.authorId,
        author: reply.author ? { id: reply.author.id, name: reply.author.name, role: reply.author.role } : null,
      },
    });
  }),
);

// DELETE /suggestions/:id - admin (keeps existing dashboard working)
suggestionsRouter.delete(
  '/:id',
  authenticate,
  requireRole('ADMIN'),
  validateParams(idParamsSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.validatedParams;

    const existing = await prisma.suggestion.findUnique({ where: { id }, select: { id: true } });
    if (!existing) {
      return sendError(res, 404, 'NOT_FOUND', 'Suggestion not found.');
    }

    await prisma.suggestion.delete({ where: { id } });
    return res.json({ data: { id } });
  }),
);

