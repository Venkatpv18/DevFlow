import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { requireCsrf } from '../../middleware/require-csrf.js';
import { validate } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/async-handler.js';
import { createAuthController } from './auth.controller.js';
import { loginValidation, registerValidation } from './auth.validation.js';

export function createAuthRouter({ authService, userModel, jwtSecret, csrfSecret, secureCookies }) {
  const router = Router();
  const controller = createAuthController({ authService, jwtSecret, csrfSecret, secureCookies });
  const requireAuth = authenticate({ UserModel: userModel, jwtSecret, secureCookies });

  router.post('/register', registerValidation, validate, asyncHandler(controller.register));
  router.post('/login', loginValidation, validate, asyncHandler(controller.login));
  router.post('/logout', requireAuth, requireCsrf(csrfSecret), controller.logout);
  router.get('/me', requireAuth, controller.me);
  router.get('/csrf', requireAuth, controller.csrf);

  return router;
}
