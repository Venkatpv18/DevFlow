
const ISSUE_STATUSES = ['backlog', 'todo', 'in_progress', 'done'];
const ISSUE_PRIORITIES = ['low', 'medium', 'high', 'critical'];
const SPRINT_STATUSES = ['planned', 'active', 'completed'];

function emptyCounts(values) {
  return Object.fromEntries(values.map((value) => [value, 0]));
}

function countMap(rows) {
  return Object.fromEntries(rows.map(({ _id, count }) => [_id, count]));
}

function getCount(rows) {
  return rows[0]?.count ?? 0;
}

export function createDashboardService({
  ProjectModel,
  MembershipModel,
  IssueModel,
  SprintModel,
}) {
  return {
    async getSummary(userId) {
      const memberships = await MembershipModel.find({ userId })
        .select('projectId')
        .lean();

      const projectIds = memberships.map(({ projectId }) => projectId);

      if (projectIds.length === 0) {
        return {
          projects: { total: 0, active: 0, archived: 0 },
          issues: {
            total: 0,
            byStatus: emptyCounts(ISSUE_STATUSES),
            byPriority: emptyCounts(ISSUE_PRIORITIES),
          },
          sprints: {
            total: 0,
            byStatus: emptyCounts(SPRINT_STATUSES),
          },
          projectSummaries: [],
        };
      }

      const [projects, issueStats, sprintStats] = await Promise.all([
        ProjectModel.find({ _id: { $in: projectIds } })
          .select('name key status')
          .sort({ updatedAt: -1 })
          .lean(),

        IssueModel.aggregate([
          { $match: { projectId: { $in: projectIds } } },
          {
            $facet: {
              total: [{ $count: 'count' }],
              byStatus: [
                { $group: { _id: '$status', count: { $sum: 1 } } },
              ],
              byPriority: [
                { $group: { _id: '$priority', count: { $sum: 1 } } },
              ],
              byProject: [
                {
                  $group: {
                    _id: '$projectId',
                    total: { $sum: 1 },
                    completed: {
                      $sum: {
                        $cond: [{ $eq: ['$status', 'done'] }, 1, 0],
                      },
                    },
                  },
                },
              ],
            },
          },
        ]),

        SprintModel.aggregate([
          { $match: { projectId: { $in: projectIds } } },
          {
            $facet: {
              total: [{ $count: 'count' }],
              byStatus: [
                { $group: { _id: '$status', count: { $sum: 1 } } },
              ],
              byProject: [
                {
                  $group: {
                    _id: '$projectId',
                    active: {
                      $sum: {
                        $cond: [{ $eq: ['$status', 'active'] }, 1, 0],
                      },
                    },
                  },
                },
              ],
            },
          },
        ]),
      ]);

      const issueResult = issueStats[0] || {};
      const sprintResult = sprintStats[0] || {};

      const issueStatusCounts = {
        ...emptyCounts(ISSUE_STATUSES),
        ...countMap(issueResult.byStatus || []),
      };

      const issuePriorityCounts = {
        ...emptyCounts(ISSUE_PRIORITIES),
        ...countMap(issueResult.byPriority || []),
      };

      const sprintStatusCounts = {
        ...emptyCounts(SPRINT_STATUSES),
        ...countMap(sprintResult.byStatus || []),
      };

      const issuesByProject = new Map(
        (issueResult.byProject || []).map((row) => [
          String(row._id),
          row,
        ]),
      );

      const sprintsByProject = new Map(
        (sprintResult.byProject || []).map((row) => [
          String(row._id),
          row,
        ]),
      );

      const projectSummaries = projects.map((project) => {
        const projectId = String(project._id);
        const issueSummary = issuesByProject.get(projectId);
        const sprintSummary = sprintsByProject.get(projectId);

        return {
          _id: project._id,
          name: project.name,
          key: project.key,
          status: project.status,
          issueCount: issueSummary?.total ?? 0,
          completedIssueCount: issueSummary?.completed ?? 0,
          activeSprintCount: sprintSummary?.active ?? 0,
        };
      });

      return {
        projects: {
          total: projects.length,
          active: projects.filter((project) => project.status === 'active').length,
          archived: projects.filter((project) => project.status === 'archived').length,
        },
        issues: {
          total: getCount(issueResult.total || []),
          byStatus: issueStatusCounts,
          byPriority: issuePriorityCounts,
        },
        sprints: {
          total: getCount(sprintResult.total || []),
          byStatus: sprintStatusCounts,
        },
        projectSummaries,
      };
    },
  };
}
