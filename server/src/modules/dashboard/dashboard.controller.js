
import { apiResponse } from '../../utils/api-response.js';

export function createDashboardController(dashboardService) {
  return {
    summary: async (req, res) => {
      const summary = await dashboardService.getSummary(req.user.id);
      res.status(200).json(apiResponse({ summary }));
    },
  };
}
