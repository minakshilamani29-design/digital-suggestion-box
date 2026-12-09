import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { sendError } from '../utils/http.js';

function getBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string' || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

export function authenticate(req, res, next) {
  const token = getBearerToken(req);

  if (!token) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Authentication is required.');
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.user = {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      departmentId: payload.departmentId ?? null,
    };
    return next();
  } catch (error) {
    const expired = error?.name === 'TokenExpiredError';
    return sendError(
      res,
      401,
      expired ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN',
      expired ? 'Your session has expired. Please sign in again.' : 'Invalid authentication token.',
    );
  }
}

export function requireRole(...allowedRoles) {
  const roles = allowedRoles.flat();
  return function requireRoleMiddleware(req, res, next) {
    if (!req.user) {
      return sendError(res, 401, 'UNAUTHORIZED', 'Authentication is required.');
    }
    if (roles.length > 0 && !roles.includes(req.user.role)) {
      return sendError(res, 403, 'FORBIDDEN', 'You do not have permission to access this resource.');
    }
    return next();
  };
}

// Backward-compatible alias for existing admin-only routes.
export const requireAdmin = [authenticate, requireRole('ADMIN')];
