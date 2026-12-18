import { ApiError } from '../../utils/ApiError.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;

function toId(value) {
  return value?.toString();
}

function toPlain(value) {
  return typeof value?.toObject === 'function' ? value.toObject() : value;
}

export function createProjectService({ ProjectModel, MembershipModel, UserModel }) {
  async function requireMembership(projectId, userId, allowedRoles) {
    const membership = await MembershipModel.findOne({ projectId, userId });
    if (!membership || (allowedRoles && !allowedRoles.includes(membership.role))) {
      throw new ApiError(404, 'PROJECT_NOT_FOUND', 'Project was not found');
    }

    return membership;
  }

  async function requireOwner(projectId, userId) {
    const membership = await requireMembership(projectId, userId, ['owner']);
    return membership;
  }

  async function findProjectForMember(projectId, userId, roles) {
    await requireMembership(projectId, userId, roles);
    const project = await ProjectModel.findById(projectId);
    if (!project) {
      throw new ApiError(404, 'PROJECT_NOT_FOUND', 'Project was not found');
    }

    return project;
  }

  return {
    async listProjects(userId, { page = DEFAULT_PAGE, limit = DEFAULT_LIMIT, status } = {}) {
      const memberships = await MembershipModel.find({ userId }).select('projectId role').lean();
      const projectIds = memberships.map(({ projectId }) => projectId);
      const filter = { _id: { $in: projectIds } };
      if (status) {
        filter.status = status;
      }

      const skip = (page - 1) * limit;
      const [projects, total] = await Promise.all([
        ProjectModel.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
        ProjectModel.countDocuments(filter),
      ]);
      const roles = new Map(memberships.map(({ projectId, role }) => [toId(projectId), role]));

      return {
        projects: projects.map((project) => ({
          ...project,
          currentRole: roles.get(toId(project._id)),
        })),
        meta: { page, limit, total, pages: Math.ceil(total / limit) },
      };
    },

    async createProject(userId, input) {
      const project = await ProjectModel.create({
        name: input.name,
        key: input.key,
        description: input.description || '',
        ownerId: userId,
      });

      try {
        await MembershipModel.create({
          projectId: project._id,
          userId,
          role: 'owner',
        });
      } catch (error) {
        await ProjectModel.deleteOne({ _id: project._id });
        throw error;
      }

      return toPlain(project);
    },

    async getProject(projectId, userId) {
      const membership = await requireMembership(projectId, userId);
      const project = await ProjectModel.findById(projectId);
      if (!project) {
        throw new ApiError(404, 'PROJECT_NOT_FOUND', 'Project was not found');
      }

      return { ...toPlain(project), currentRole: membership.role };
    },

    async updateProject(projectId, userId, updates) {
      await requireOwner(projectId, userId);
      const project = await ProjectModel.findById(projectId);
      if (!project) {
        throw new ApiError(404, 'PROJECT_NOT_FOUND', 'Project was not found');
      }

      for (const field of ['name', 'description', 'status']) {
        if (updates[field] !== undefined) {
          project[field] = updates[field];
        }
      }
      await project.save();
      return toPlain(project);
    },

    async listMembers(projectId, userId) {
      await findProjectForMember(projectId, userId);
      return MembershipModel.find({ projectId })
        .populate('userId', 'name email')
        .sort({ createdAt: 1 })
        .lean();
    },

    async addMember(projectId, actorId, { email, role = 'member' }) {
      await requireOwner(projectId, actorId);
      const user = await UserModel.findOne({ email: email.toLowerCase().trim() });
      if (!user) {
        throw new ApiError(404, 'USER_NOT_FOUND', 'User was not found');
      }

      const existing = await MembershipModel.findOne({ projectId, userId: user._id });
      if (existing) {
        throw new ApiError(409, 'MEMBERSHIP_EXISTS', 'User is already a project member');
      }

      return MembershipModel.create({ projectId, userId: user._id, role });
    },

    async updateMemberRole(projectId, actorId, targetUserId, role) {
      await requireOwner(projectId, actorId);
      const project = await ProjectModel.findById(projectId);
      const membership = await MembershipModel.findOne({ projectId, userId: targetUserId });
      if (!project || !membership) {
        throw new ApiError(404, 'MEMBERSHIP_NOT_FOUND', 'Project membership was not found');
      }

      if (toId(project.ownerId) === toId(targetUserId) && role !== 'owner') {
        throw new ApiError(409, 'PROJECT_OWNER_REQUIRED', 'The project creator must remain an owner');
      }

      if (membership.role === 'owner' && role !== 'owner') {
        const ownerCount = await MembershipModel.countDocuments({ projectId, role: 'owner' });
        if (ownerCount <= 1) {
          throw new ApiError(409, 'LAST_OWNER_REQUIRED', 'A project must have at least one owner');
        }
      }

      membership.role = role;
      await membership.save();
      return membership;
    },

    async removeMember(projectId, actorId, targetUserId) {
      await requireOwner(projectId, actorId);
      const project = await ProjectModel.findById(projectId);
      const membership = await MembershipModel.findOne({ projectId, userId: targetUserId });
      if (!project || !membership) {
        throw new ApiError(404, 'MEMBERSHIP_NOT_FOUND', 'Project membership was not found');
      }

      if (toId(project.ownerId) === toId(targetUserId)) {
        throw new ApiError(409, 'PROJECT_OWNER_REQUIRED', 'The project creator cannot be removed');
      }

      if (membership.role === 'owner') {
        const ownerCount = await MembershipModel.countDocuments({ projectId, role: 'owner' });
        if (ownerCount <= 1) {
          throw new ApiError(409, 'LAST_OWNER_REQUIRED', 'A project must have at least one owner');
        }
      }

      await MembershipModel.deleteOne({ projectId, userId: targetUserId });
    },
  };
}
