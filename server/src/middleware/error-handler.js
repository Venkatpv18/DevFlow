
import { ApiError } from '../utils/ApiError.js';

export function errorHandler(error, _req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const isDuplicate = error?.code === 11000;
  const isValidationError = error?.name === 'ValidationError';

  const status = error instanceof ApiError
    ? error.status
    : isDuplicate
      ? 409
      : isValidationError
        ? 400
        : 500;

  const code = error instanceof ApiError
    ? error.code
    : isDuplicate
      ? 'CONFLICT'
      : isValidationError
        ? 'VALIDATION_ERROR'
        : 'INTERNAL_SERVER_ERROR';

  const message = status === 500
    ? 'An unexpected error occurred'
    : isDuplicate
      ? 'A record with the provided value already exists'
      : isValidationError
        ? 'Stored data failed validation'
        : error.message;

  const response = {
    success: false,
    error: { code, message },
  };

  if (error instanceof ApiError && error.details) {
    response.error.details = error.details;
  }

  res.status(status).json(response);
}
