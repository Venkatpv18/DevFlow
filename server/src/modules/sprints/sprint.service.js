import { ApiError } from '../../utils/ApiError.js';
import { assertMutableSprint } from './sprint.rules.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const ISSUE_STATUSES = ['backlog', 'todo', 'in_progress', 'done'];

function isValidDateRange(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return !Number.isNaN(start.getTime())
    && !Number.isNaN(end.getTime())
    && start < end;
}

export function createSprintService({ SprintModel, IssueModel, ProjectModel, MembershipModel }) {
  async function requireMembership(projectId, userId) {
    const membership = await MembershipModel.findOne({ projectId, userId });
    if (!membership) {
      throw new ApiError(404, 'PROJECT_NOT_FOUND', 'Project was not found');
    }

    return membership;
  }

  async function requireActiveProject(projectId, userId) {
    await requireMembership(projectId, userId);
    const project = await ProjectModel.findById(projectId);
    if (!project) {
      throw new ApiError(404, 'PROJECT_NOT_FOUND', 'Project was not found');
    }
    if (project.status !== 'active') {
      throw new ApiError(409, 'PROJECT_ARCHIVED', 'Archived projects cannot be changed');
    }

    return project;
  }

  async function requireSprint(sprintId, userId) {
    const sprint = await SprintModel.findById(sprintId);
    if (!sprint) {
      throw new ApiError(404, 'SPRINT_NOT_FOUND', 'Sprint was not found');
    }
    await requireMembership(sprint.projectId, userId);

    return sprint;
  }

  function requireMutableSprint(sprint) {
    assertMutableSprint(sprint);
  }

  function ensureValidDateRange(startDate, endDate) {
    if (!isValidDateRange(startDate, endDate)) {
      throw new ApiError(400, 'INVALID_SPRINT_DATES', 'Sprint end date must be after its start date');
    }
  }

  return {
    async listSprints(projectId, userId, { page = DEFAULT_PAGE, limit = DEFAULT_LIMIT } = {}) {
      await requireMembership(projectId, userId);
      const filter = { projectId };
      const skip = (page - 1) * limit;
      const [sprints, total] = await Promise.all([
        SprintModel.find(filter).sort({ startDate: 1, createdAt: 1 }).skip(skip).limit(limit).lean(),
        SprintModel.countDocuments(filter),
      ]);

      return {
        sprints,
        meta: { page, limit, total, pages: Math.ceil(total / limit) },
      };
    },

    async createSprint(projectId, userId, input) {
      const project = await requireActiveProject(projectId, userId);
      ensureValidDateRange(input.startDate, input.endDate);
      return SprintModel.create({
        projectId: project._id,
        name: input.name,
        goal: input.goal || '',
        startDate: input.startDate,
        endDate: input.endDate,
      });
    },

    async getSprint(sprintId, userId) {
      return requireSprint(sprintId, userId);
    },

    async updateSprint(sprintId, userId, updates) {
      const sprint = await requireSprint(sprintId, userId);
      await requireActiveProject(sprint.projectId, userId);
      requireMutableSprint(sprint);

      const startDate = updates.startDate ?? sprint.startDate;
      const endDate = updates.endDate ?? sprint.endDate;
      ensureValidDateRange(startDate, endDate);

      for (const field of ['name', 'goal', 'startDate', 'endDate']) {
        if (updates[field] !== undefined) {
          sprint[field] = updates[field];
        }
      }

      await sprint.save();
      return sprint;
    },

    async startSprint(sprintId, userId) {
      const sprint = await requireSprint(sprintId, userId);
      await requireActiveProject(sprint.projectId, userId);
      if (sprint.status !== 'planned') {
        throw new ApiError(409, 'INVALID_SPRINT_TRANSITION', 'Only planned sprints can be started');
      }

      sprint.status = 'active';
      await sprint.save();
      return sprint;
    },

    async completeSprint(sprintId, userId) {
      const sprint = await requireSprint(sprintId, userId);
      await requireActiveProject(sprint.projectId, userId);
      if (sprint.status !== 'active') {
        throw new ApiError(409, 'INVALID_SPRINT_TRANSITION', 'Only active sprints can be completed');
      }

      sprint.status = 'completed';
      await sprint.save();
      return sprint;
    },

    async getBoard(sprintId, userId) {
      const sprint = await requireSprint(sprintId, userId);
      const issues = await IssueModel.find({
        projectId: sprint.projectId,
        sprintId: sprint._id,
      })
        .populate('assigneeId', 'name email')
        .sort({ number: 1 })
        .lean();
      const columns = Object.fromEntries(ISSUE_STATUSES.map((status) => [status, []]));
      for (const issue of issues) {
        columns[issue.status].push(issue);
      }

      return { sprint, columns };
    },

    async addIssueToSprint(sprintId, userId, issueId) {
      const sprint = await requireSprint(sprintId, userId);
      await requireActiveProject(sprint.projectId, userId);
      requireMutableSprint(sprint);

      const issue = await IssueModel.findOneAndUpdate(
        {
          _id: issueId,
          projectId: sprint.projectId,
          sprintId: null,
        },
        { $set: { sprintId: sprint._id } },
        { new: true, runValidators: true },
      );
      if (!issue) {
        const existingIssue = await IssueModel.exists({
          _id: issueId,
          projectId: sprint.projectId,
        });
        if (!existingIssue) {
          throw new ApiError(404, 'ISSUE_NOT_FOUND', 'Issue was not found');
        }
        throw new ApiError(409, 'ISSUE_ALREADY_IN_SPRINT', 'Issue is already assigned to a sprint');
      }

      return issue;
    },

    async moveIssue(sprintId, issueId, userId, status) {
      const sprint = await requireSprint(sprintId, userId);
      await requireActiveProject(sprint.projectId, userId);
      requireMutableSprint(sprint);

      const issue = await IssueModel.findOne({
        _id: issueId,
        projectId: sprint.projectId,
        sprintId: sprint._id,
      });
      if (!issue) {
        throw new ApiError(404, 'ISSUE_NOT_FOUND', 'Issue was not found on this sprint board');
      }
      if (!ISSUE_STATUSES.includes(status)) {
        throw new ApiError(400, 'INVALID_ISSUE_STATUS', 'Issue status is invalid');
      }

      issue.status = status;
      await issue.save();
      return issue;
    },

    async removeIssueFromSprint(sprintId, issueId, userId) {
      const sprint = await requireSprint(sprintId, userId);
      await requireActiveProject(sprint.projectId, userId);
      requireMutableSprint(sprint);

      const issue = await IssueModel.findOne({
        _id: issueId,
        projectId: sprint.projectId,
        sprintId: sprint._id,
      });
      if (!issue) {
        throw new ApiError(404, 'ISSUE_NOT_FOUND', 'Issue was not found on this sprint board');
      }

      issue.sprintId = null;
      issue.status = 'backlog';
      await issue.save();
    },
  };
}
