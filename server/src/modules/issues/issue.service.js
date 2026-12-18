import { ApiError } from '../../utils/ApiError.js';
import { assertIssueSprintMutable } from '../sprints/sprint.rules.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;

function toId(value) {
  return value?.toString();
}

function toPlain(value) {
  return typeof value?.toObject === 'function' ? value.toObject() : value;
}

export function createIssueService({
  IssueModel,
  ProjectModel,
  MembershipModel,
  UserModel,
  SprintModel,
}) {
  async function requireMembership(projectId, userId) {
    const membership = await MembershipModel.findOne({ projectId, userId });
    if (!membership) {
      throw new ApiError(404, 'PROJECT_NOT_FOUND', 'Project was not found');
    }

    return membership;
  }

  async function requireIssue(issueId, userId) {
    const issue = await IssueModel.findById(issueId);
    if (!issue) {
      throw new ApiError(404, 'ISSUE_NOT_FOUND', 'Issue was not found');
    }
    await requireMembership(issue.projectId, userId);

    return issue;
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

  async function validateAssignee(projectId, assigneeId) {
    if (assigneeId === null) {
      return null;
    }
    if (assigneeId === undefined) {
      return undefined;
    }

    const user = await UserModel.findById(assigneeId).select('_id').lean();
    if (!user) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'Assignee was not found');
    }

    const membership = await MembershipModel.findOne({
      projectId,
      userId: assigneeId,
    });
    if (!membership) {
      throw new ApiError(400, 'ASSIGNEE_NOT_IN_PROJECT', 'Assignee must be a member of this project');
    }

    return user._id;
  }

  function populateIssue(query) {
    return query
      .populate('reporterId', 'name email')
      .populate('assigneeId', 'name email');
  }

  return {
    async listIssues(projectId, userId, filters = {}) {
      await requireMembership(projectId, userId);
      const { page = DEFAULT_PAGE, limit = DEFAULT_LIMIT, status, priority, type, assigneeId } = filters;
      const filter = { projectId };
      if (status) filter.status = status;
      if (priority) filter.priority = priority;
      if (type) filter.type = type;
      if (assigneeId) filter.assigneeId = assigneeId;

      const skip = (page - 1) * limit;
      const [issues, total] = await Promise.all([
        populateIssue(IssueModel.find(filter))
          .sort({ updatedAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        IssueModel.countDocuments(filter),
      ]);

      return {
        issues,
        meta: { page, limit, total, pages: Math.ceil(total / limit) },
      };
    },

    async createIssue(projectId, userId, input) {
      const project = await requireActiveProject(projectId, userId);
      const assigneeId = await validateAssignee(projectId, input.assigneeId);
      const allocatedProject = await ProjectModel.findOneAndUpdate(
        { _id: project._id, status: 'active' },
        { $inc: { issueSequence: 1 } },
        { new: true },
      );
      if (!allocatedProject) {
        throw new ApiError(409, 'PROJECT_ARCHIVED', 'Archived projects cannot be changed');
      }

      const issue = await IssueModel.create({
        projectId: project._id,
        number: allocatedProject.issueSequence,
        title: input.title,
        description: input.description || '',
        type: input.type || 'task',
        priority: input.priority || 'medium',
        reporterId: userId,
        assigneeId: assigneeId ?? null,
      });

      return toPlain(issue);
    },

    async getIssue(issueId, userId) {
      const issue = await requireIssue(issueId, userId);
      return populateIssue(IssueModel.findById(issue._id)).lean();
    },

    async updateIssue(issueId, userId, updates) {
      const issue = await requireIssue(issueId, userId);
      await requireActiveProject(issue.projectId, userId);
      await assertIssueSprintMutable(issue, SprintModel);

      if (Object.hasOwn(updates, 'assigneeId')) {
        issue.assigneeId = await validateAssignee(issue.projectId, updates.assigneeId);
      }
      for (const field of ['title', 'description', 'type', 'status', 'priority']) {
        if (updates[field] !== undefined) {
          issue[field] = updates[field];
        }
      }

      await issue.save();
      return populateIssue(IssueModel.findById(issue._id)).lean();
    },

    async deleteIssue(issueId, userId) {
      const issue = await requireIssue(issueId, userId);
      await requireActiveProject(issue.projectId, userId);
      await assertIssueSprintMutable(issue, SprintModel);
      await IssueModel.deleteOne({ _id: issue._id });
    },
  };
}
