import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { requireCsrf } from '../../middleware/require-csrf.js';
import { validate } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/async-handler.js';
import { createIssueController } from './issue.controller.js';
import {
  createIssueValidation,
  issueIdParamValidation,
  projectIssuesValidation,
  updateIssueValidation,
} from './issue.validation.js';
import { createIssueService } from './issue.service.js';

export function createIssueRouter({
  IssueModel,
  ProjectModel,
  MembershipModel,
  UserModel,
  SprintModel,
  jwtSecret,
  csrfSecret,
  secureCookies,
}) {
  const router = Router();
  const service = createIssueService({
    IssueModel,
    ProjectModel,
    MembershipModel,
    UserModel,
    SprintModel,
  });
  const controller = createIssueController(service);
  const requireAuth = authenticate({ UserModel, jwtSecret, secureCookies });
  const requireCsrfToken = requireCsrf(csrfSecret);

  router.get(
    '/projects/:projectId/issues',
    requireAuth,
    projectIssuesValidation,
    validate,
    asyncHandler(controller.list),
  );
  router.post(
    '/projects/:projectId/issues',
    requireAuth,
    requireCsrfToken,
    createIssueValidation,
    validate,
    asyncHandler(controller.create),
  );
  router.get(
    '/issues/:issueId',
    requireAuth,
    issueIdParamValidation,
    validate,
    asyncHandler(controller.get),
  );
  router.patch(
    '/issues/:issueId',
    requireAuth,
    requireCsrfToken,
    updateIssueValidation,
    validate,
    asyncHandler(controller.update),
  );
  router.delete(
    '/issues/:issueId',
    requireAuth,
    requireCsrfToken,
    issueIdParamValidation,
    validate,
    asyncHandler(controller.remove),
  );

  return router;
}
