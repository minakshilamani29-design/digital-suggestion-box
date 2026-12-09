import { env } from '../config/env.js';

export function asyncHandler(handler) {
  return function wrappedHandler(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

export function sendError(res, status, code, message, details) {
  return res.status(status).json({
    data: null,
    error: {
      code,
      message,
      ...(details ? { details } : {}),
    },
  });
}

export function notFoundHandler(req, res) {
  return sendError(res, 404, 'NOT_FOUND', `No route matches ${req.method} ${req.originalUrl}.`);
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error?.type === 'entity.parse.failed') {
    return sendError(res, 400, 'INVALID_JSON', 'Request body must be valid JSON.');
  }

  if (error?.code === 'P2025') {
    return sendError(res, 404, 'NOT_FOUND', 'The requested record was not found.');
  }

  if (env.nodeEnv !== 'test') {
    console.error(error);
  }

  return sendError(res, 500, 'INTERNAL_ERROR', 'An unexpected server error occurred.');
}
