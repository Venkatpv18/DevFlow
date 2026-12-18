import { ApiError } from '../../utils/ApiError.js';

export function assertMutableSprint(sprint) {
  if (sprint.status === 'completed') {
    throw new ApiError(409, 'SPRINT_COMPLETED', 'Completed sprints cannot be changed');
  }
}

export async function assertIssueSprintMutable(issue, SprintModel) {
  if (!issue.sprintId) {
    return;
  }

  const sprint = await SprintModel.findOne({
    _id: issue.sprintId,
    projectId: issue.projectId,
  }).select('status');

  if (!sprint) {
    throw new ApiError(409, 'SPRINT_REFERENCE_INVALID', 'Issue sprint is not available');
  }

  assertMutableSprint(sprint);
}
