import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/async-handler.js';

export function authorizeProjectRole(ProjectMembership, allowedRoles) {
  return asyncHandler(async (req, _res, next) => {
    const membership = await ProjectMembership.findOne({
      projectId: req.params.projectId,
      userId: req.user.id,
    });

    if (!membership || !allowedRoles.includes(membership.role)) {
      throw new ApiError(403, 'FORBIDDEN', 'You do not have permission for this project');
    }

    req.projectMembership = membership;
    return next();
  });
}
