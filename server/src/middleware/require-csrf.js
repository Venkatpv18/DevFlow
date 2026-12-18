import { ApiError } from '../utils/ApiError.js';
import { verifyCsrfToken } from '../utils/csrf-token.js';

export function requireCsrf(csrfSecret) {
  return function checkCsrf(req, _res, next) {
    if (!verifyCsrfToken(req.get('x-csrf-token'), csrfSecret)) {
      return next(new ApiError(403, 'CSRF_VALIDATION_FAILED', 'CSRF token is missing or invalid'));
    }

    return next();
  };
}
