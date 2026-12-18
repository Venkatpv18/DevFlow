
import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { asyncHandler } from '../../utils/async-handler.js';
import { createDashboardController } from './dashboard.controller.js';
import { createDashboardService } from './dashboard.service.js';

export function createDashboardRouter({
  ProjectModel,
  MembershipModel,
  IssueModel,
  SprintModel,
  UserModel,
  jwtSecret,
  secureCookies,
}) {
  const router = Router();

  const service = createDashboardService({
    ProjectModel,
    MembershipModel,
    IssueModel,
    SprintModel,
  });

  const controller = createDashboardController(service);
  const requireAuth = authenticate({ UserModel, jwtSecret, secureCookies });

  router.get('/summary', requireAuth, asyncHandler(controller.summary));

  return router;
}
