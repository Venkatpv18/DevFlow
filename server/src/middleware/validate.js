
import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

export function validate(req, _res, next) {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const details = result.array().map((error) => ({
      field: error.path || error.param || 'request',
      location: error.location || 'body',
      message: error.msg,
    }));

    return next(
      new ApiError(
        400,
        'VALIDATION_ERROR',
        'Request validation failed',
        details,
      ),
    );
  }

  return next();
}
