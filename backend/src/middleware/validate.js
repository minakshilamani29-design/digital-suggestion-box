import { sendError } from '../utils/http.js';

export function validateBody(schema) {
  return function validateBodyMiddleware(req, res, next) {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'Invalid request body.', {
        fields: result.error.flatten().fieldErrors,
      });
    }

    req.body = result.data;
    return next();
  };
}

export function validateQuery(schema) {
  return function validateQueryMiddleware(req, res, next) {
    const result = schema.safeParse(req.query ?? {});

    if (!result.success) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'Invalid query parameters.', {
        fields: result.error.flatten().fieldErrors,
      });
    }

    req.validatedQuery = result.data;
    return next();
  };
}

export function validateParams(schema) {
  return function validateParamsMiddleware(req, res, next) {
    const result = schema.safeParse(req.params ?? {});

    if (!result.success) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'Invalid route parameters.', {
        fields: result.error.flatten().fieldErrors,
      });
    }

    req.validatedParams = result.data;
    return next();
  };
}
