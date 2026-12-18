import { apiResponse } from '../../utils/api-response.js';

export function createProjectController(projectService) {
  return {
    list: async (req, res) => {
      const result = await projectService.listProjects(req.user.id, req.query);
      res.status(200).json(apiResponse(result.projects, result.meta));
    },

    create: async (req, res) => {
      const project = await projectService.createProject(req.user.id, req.body);
      res.status(201).json(apiResponse({ project }));
    },

    get: async (req, res) => {
      const project = await projectService.getProject(req.params.projectId, req.user.id);
      res.status(200).json(apiResponse({ project }));
    },

    update: async (req, res) => {
      const project = await projectService.updateProject(
        req.params.projectId,
        req.user.id,
        req.body,
      );
      res.status(200).json(apiResponse({ project }));
    },

    listMembers: async (req, res) => {
      const members = await projectService.listMembers(req.params.projectId, req.user.id);
      res.status(200).json(apiResponse({ members }));
    },

    addMember: async (req, res) => {
      const member = await projectService.addMember(
        req.params.projectId,
        req.user.id,
        req.body,
      );
      res.status(201).json(apiResponse({ member }));
    },

    updateMember: async (req, res) => {
      const member = await projectService.updateMemberRole(
        req.params.projectId,
        req.user.id,
        req.params.userId,
        req.body.role,
      );
      res.status(200).json(apiResponse({ member }));
    },

    removeMember: async (req, res) => {
      await projectService.removeMember(
        req.params.projectId,
        req.user.id,
        req.params.userId,
      );
      res.status(204).end();
    },
  };
}
