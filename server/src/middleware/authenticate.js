import jwt from 'jsonwebtoken';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/async-handler.js';
import { toPublicUser } from '../modules/users/user.service.js';

export function authCookieName(secureCookies) {
  return secureCookies ? '__Host-devflow_access' : 'devflow_access';
}

export function authenticate({ UserModel, jwtSecret, secureCookies }) {
  const cookieName = authCookieName(secureCookies);

  return asyncHandler(async (req, _res, next) => {
    const token = req.cookies[cookieName];
    if (!token) {
      throw new ApiError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required');
    }

    let payload;
    try {
      payload = jwt.verify(token, jwtSecret);
    } catch {
      throw new ApiError(401, 'INVALID_AUTHENTICATION', 'Authentication is invalid or expired');
    }

    if (typeof payload !== 'object' || typeof payload.sub !== 'string') {
      throw new ApiError(401, 'INVALID_AUTHENTICATION', 'Authentication is invalid or expired');
    }

    const user = await UserModel.findById(payload.sub);
    if (!user) {
      throw new ApiError(401, 'INVALID_AUTHENTICATION', 'Authentication is invalid or expired');
    }

    req.user = toPublicUser(user);
    return next();
  });
}
