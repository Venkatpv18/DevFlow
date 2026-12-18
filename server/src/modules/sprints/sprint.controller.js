import { apiResponse } from '../../utils/api-response.js';

export function createSprintController(sprintService) {
  return {
    list: async (req, res) => {
      const result = await sprintService.listSprints(
        req.params.projectId,
        req.user.id,
        req.query,
      );
      res.status(200).json(apiResponse(result.sprints, result.meta));
    },

    create: async (req, res) => {
      const sprint = await sprintService.createSprint(
        req.params.projectId,
        req.user.id,
        req.body,
      );
      res.status(201).json(apiResponse({ sprint }));
    },

    get: async (req, res) => {
      const sprint = await sprintService.getSprint(req.params.sprintId, req.user.id);
      res.status(200).json(apiResponse({ sprint }));
    },

    update: async (req, res) => {
      const sprint = await sprintService.updateSprint(
        req.params.sprintId,
        req.user.id,
        req.body,
      );
      res.status(200).json(apiResponse({ sprint }));
    },

    start: async (req, res) => {
      const sprint = await sprintService.startSprint(req.params.sprintId, req.user.id);
      res.status(200).json(apiResponse({ sprint }));
    },

    complete: async (req, res) => {
      const sprint = await sprintService.completeSprint(req.params.sprintId, req.user.id);
      res.status(200).json(apiResponse({ sprint }));
    },

    board: async (req, res) => {
      const board = await sprintService.getBoard(req.params.sprintId, req.user.id);
      res.status(200).json(apiResponse(board));
    },

    addIssue: async (req, res) => {
      const issue = await sprintService.addIssueToSprint(
        req.params.sprintId,
        req.user.id,
        req.body.issueId,
      );
      res.status(200).json(apiResponse({ issue }));
    },

    moveIssue: async (req, res) => {
      const issue = await sprintService.moveIssue(
        req.params.sprintId,
        req.params.issueId,
        req.user.id,
        req.body.status,
      );
      res.status(200).json(apiResponse({ issue }));
    },

    removeIssue: async (req, res) => {
      await sprintService.removeIssueFromSprint(
        req.params.sprintId,
        req.params.issueId,
        req.user.id,
      );
      res.status(204).end();
    },
  };
}
