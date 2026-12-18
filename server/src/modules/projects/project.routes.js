import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorizeProjectRole } from '../../middleware/authorize-project-role.js';
import { requireCsrf } from '../../middleware/require-csrf.js';
import { validate } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/async-handler.js';
import { createProjectController } from './project.controller.js';
import {
  addMemberValidation,
  createProjectValidation,
  listProjectsValidation,
  projectIdParamValidation,
  removeMemberValidation,
  updateMemberValidation,
  updateProjectValidation,
} from './project.validation.js';
import { createProjectService } from './project.service.js';

export function createProjectRouter({
  ProjectModel,
  MembershipModel,
  UserModel,
  jwtSecret,
  csrfSecret,
  secureCookies,
}) {
  const router = Router();
  const service = createProjectService({ ProjectModel, MembershipModel, UserModel });
  const controller = createProjectController(service);
  const requireAuth = authenticate({ UserModel, jwtSecret, secureCookies });
  const requireOwner = authorizeProjectRole(MembershipModel, ['owner']);
  const requireMember = authorizeProjectRole(MembershipModel, ['owner', 'member']);
  const requireCsrfToken = requireCsrf(csrfSecret);

  router.use(requireAuth);
  router.get('/', listProjectsValidation, validate, asyncHandler(controller.list));
  router.post('/', requireCsrfToken, createProjectValidation, validate, asyncHandler(controller.create));
  router.get('/:projectId', projectIdParamValidation, validate, asyncHandler(controller.get));
  router.patch(
    '/:projectId',
    requireCsrfToken,
    updateProjectValidation,
    validate,
    requireOwner,
    asyncHandler(controller.update),
  );
  router.get(
    '/:projectId/members',
    projectIdParamValidation,
    validate,
    requireMember,
    asyncHandler(controller.listMembers),
  );
  router.post(
    '/:projectId/members',
    requireCsrfToken,
    addMemberValidation,
    validate,
    requireOwner,
    asyncHandler(controller.addMember),
  );
  router.patch(
    '/:projectId/members/:userId',
    requireCsrfToken,
    updateMemberValidation,
    validate,
    requireOwner,
    asyncHandler(controller.updateMember),
  );
  router.delete(
    '/:projectId/members/:userId',
    requireCsrfToken,
    removeMemberValidation,
    validate,
    requireOwner,
    asyncHandler(controller.removeMember),
  );

  return router;
}
