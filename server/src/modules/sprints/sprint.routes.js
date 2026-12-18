import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { requireCsrf } from '../../middleware/require-csrf.js';
import { validate } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/async-handler.js';
import { createSprintController } from './sprint.controller.js';
import {
  addIssueToSprintValidation,
  createSprintValidation,
  moveSprintIssueValidation,
  projectSprintsValidation,
  sprintIdParamValidation,
  sprintIssueParamValidation,
  updateSprintValidation,
} from './sprint.validation.js';
import { createSprintService } from './sprint.service.js';

export function createSprintRouter({
  SprintModel,
  IssueModel,
  ProjectModel,
  MembershipModel,
  UserModel,
  jwtSecret,
  csrfSecret,
  secureCookies,
}) {
  const router = Router();
  const service = createSprintService({
    SprintModel,
    IssueModel,
    ProjectModel,
    MembershipModel,
  });
  const controller = createSprintController(service);
  const requireAuth = authenticate({ UserModel, jwtSecret, secureCookies });
  const requireCsrfToken = requireCsrf(csrfSecret);

  router.get(
    '/projects/:projectId/sprints',
    requireAuth,
    projectSprintsValidation,
    validate,
    asyncHandler(controller.list),
  );
  router.post(
    '/projects/:projectId/sprints',
    requireAuth,
    requireCsrfToken,
    createSprintValidation,
    validate,
    asyncHandler(controller.create),
  );
  router.get(
    '/sprints/:sprintId',
    requireAuth,
    sprintIdParamValidation,
    validate,
    asyncHandler(controller.get),
  );
  router.patch(
    '/sprints/:sprintId',
    requireAuth,
    requireCsrfToken,
    updateSprintValidation,
    validate,
    asyncHandler(controller.update),
  );
  router.post(
    '/sprints/:sprintId/start',
    requireAuth,
    requireCsrfToken,
    sprintIdParamValidation,
    validate,
    asyncHandler(controller.start),
  );
  router.post(
    '/sprints/:sprintId/complete',
    requireAuth,
    requireCsrfToken,
    sprintIdParamValidation,
    validate,
    asyncHandler(controller.complete),
  );
  router.get(
    '/sprints/:sprintId/board',
    requireAuth,
    sprintIdParamValidation,
    validate,
    asyncHandler(controller.board),
  );
  router.post(
    '/sprints/:sprintId/issues',
    requireAuth,
    requireCsrfToken,
    addIssueToSprintValidation,
    validate,
    asyncHandler(controller.addIssue),
  );
  router.patch(
    '/sprints/:sprintId/issues/:issueId',
    requireAuth,
    requireCsrfToken,
    moveSprintIssueValidation,
    validate,
    asyncHandler(controller.moveIssue),
  );
  router.delete(
    '/sprints/:sprintId/issues/:issueId',
    requireAuth,
    requireCsrfToken,
    sprintIssueParamValidation,
    validate,
    asyncHandler(controller.removeIssue),
  );

  return router;
}
