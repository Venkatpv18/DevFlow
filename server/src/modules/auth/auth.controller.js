import jwt from 'jsonwebtoken';
import { authCookieName } from '../../middleware/authenticate.js';
import { createCsrfToken } from '../../utils/csrf-token.js';
import { apiResponse } from '../../utils/api-response.js';

const ACCESS_TOKEN_TTL_MS = 30 * 60 * 1000;

function cookieOptions(secureCookies) {
  return {
    httpOnly: true,
    secure: secureCookies,
    sameSite: 'lax',
    path: '/',
    maxAge: ACCESS_TOKEN_TTL_MS,
  };
}

export function createAuthController({ authService, jwtSecret, csrfSecret, secureCookies }) {
  const cookieName = authCookieName(secureCookies);
  const options = cookieOptions(secureCookies);

  function setAccessCookie(res, user) {
    const token = jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: '30m' });
    res.cookie(cookieName, token, options);
  }

  return {
    register: async (req, res) => {
      const user = await authService.register(req.body);
      setAccessCookie(res, user);
      res.status(201).json(apiResponse({ user }));
    },

    login: async (req, res) => {
      const user = await authService.login(req.body);
      setAccessCookie(res, user);
      res.status(200).json(apiResponse({ user }));
    },

    logout: (_req, res) => {
      res.clearCookie(cookieName, {
        httpOnly: options.httpOnly,
        secure: options.secure,
        sameSite: options.sameSite,
        path: options.path,
      });
      res.status(204).end();
    },

    me: (req, res) => {
      res.status(200).json(apiResponse({ user: req.user }));
    },

    csrf: (_req, res) => {
      res.status(200).json(apiResponse({ token: createCsrfToken(csrfSecret) }));
    },
  };
}
