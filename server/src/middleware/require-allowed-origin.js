import { ApiError } from '../utils/ApiError.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function requireAllowedOrigin(allowedOrigin) {
  return function checkOrigin(req, _res, next) {
    if (SAFE_METHODS.has(req.method)) {
      return next();
    }

    if (req.get('origin') !== allowedOrigin) {
      return next(new ApiError(403, 'ORIGIN_NOT_ALLOWED', 'Request origin is not allowed'));
    }

    return next();
  };
}
