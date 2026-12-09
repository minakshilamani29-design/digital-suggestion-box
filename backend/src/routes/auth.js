import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { prisma } from '../utils/prisma.js';
import { asyncHandler, sendError } from '../utils/http.js';
import { validateBody } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { loginSchema, registerSchema } from '../modules/auth/auth.schemas.js';
import {
  findUserByEmail,
  findUserById,
  hashPassword,
  signAuthToken,
  toPublicUser,
  verifyPassword,
} from '../modules/auth/auth.service.js';

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    data: null,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many authentication attempts. Please try again in a few minutes.',
    },
  },
});

authRouter.use(authLimiter);

authRouter.post(
  '/register',
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    const existing = await findUserByEmail(email);
    if (existing) {
      return sendError(res, 409, 'EMAIL_IN_USE', 'An account with this email already exists.', {
        fields: { email: ['An account with this email already exists.'] },
      });
    }

    const passwordHash = await hashPassword(password);

    // Role is ALWAYS CITIZEN. Any role in the body is ignored.
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: 'CITIZEN',
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        departmentId: true,
        createdAt: true,
      },
    });

    const token = signAuthToken(user);

    return res.status(201).json({
      data: {
        token,
        user: toPublicUser(user),
      },
    });
  }),
);

authRouter.post(
  '/login',
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await findUserByEmail(email);
    const passwordMatches = user ? await verifyPassword(password, user.passwordHash) : false;

    if (!user || !passwordMatches) {
      return sendError(res, 401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }

    const token = signAuthToken(user);

    return res.json({
      data: {
        token,
        user: toPublicUser(user),
      },
    });
  }),
);

authRouter.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    const user = await findUserById(req.user.id);
    if (!user) {
      return sendError(res, 401, 'UNAUTHORIZED', 'Account not found.');
    }
    return res.json({ data: { user: toPublicUser(user) } });
  }),
);

authRouter.post('/logout', (_req, res) => {
  // JWT is stateless; the client clears its token. Endpoint exists for symmetry.
  return res.json({ data: { success: true } });
});
