import { apiResponse } from '../../utils/api-response.js';

export function createIssueController(issueService) {
  return {
    list: async (req, res) => {
      const result = await issueService.listIssues(
        req.params.projectId,
        req.user.id,
        req.query,
      );
      res.status(200).json(apiResponse(result.issues, result.meta));
    },

    create: async (req, res) => {
      const issue = await issueService.createIssue(
        req.params.projectId,
        req.user.id,
        req.body,
      );
      res.status(201).json(apiResponse({ issue }));
    },

    get: async (req, res) => {
      const issue = await issueService.getIssue(req.params.issueId, req.user.id);
      res.status(200).json(apiResponse({ issue }));
    },

    update: async (req, res) => {
      const issue = await issueService.updateIssue(
        req.params.issueId,
        req.user.id,
        req.body,
      );
      res.status(200).json(apiResponse({ issue }));
    },

    remove: async (req, res) => {
      await issueService.deleteIssue(req.params.issueId, req.user.id);
      res.status(204).end();
    },
  };
}
