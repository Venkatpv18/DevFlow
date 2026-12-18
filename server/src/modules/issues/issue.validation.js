import { body, param, query } from 'express-validator';

export const projectIssuesValidation = [
  param('projectId').isMongoId().withMessage('Invalid project ID'),
  query('page').optional().isInt({ min: 1, max: 100000 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('status').optional().isIn(['backlog', 'todo', 'in_progress', 'done']),
  query('priority').optional().isIn(['low', 'medium', 'high', 'critical']),
  query('type').optional().isIn(['bug', 'feature', 'task']),
  query('assigneeId').optional().isMongoId().withMessage('Invalid assignee ID'),
];

export const createIssueValidation = [
  param('projectId').isMongoId().withMessage('Invalid project ID'),
  body('title').trim().isLength({ min: 3, max: 200 })
    .withMessage('Issue title must be between 3 and 200 characters'),
  body('description').optional().trim().isLength({ max: 5000 })
    .withMessage('Issue description must not exceed 5000 characters'),
  body('type').optional().isIn(['bug', 'feature', 'task'])
    .withMessage('Issue type must be bug, feature, or task'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Issue priority is invalid'),
  body('assigneeId').optional({ nullable: true })
    .isMongoId().withMessage('Invalid assignee ID'),
  body().custom((value) => !Object.hasOwn(value || {}, 'projectId')
    && !Object.hasOwn(value || {}, 'number')
    && !Object.hasOwn(value || {}, 'reporterId')
    && !Object.hasOwn(value || {}, 'sprintId')
    && !Object.hasOwn(value || {}, 'releaseId'))
    .withMessage('Project, issue number, reporter, sprint, and release are server-managed'),
];

export const issueIdParamValidation = [
  param('issueId').isMongoId().withMessage('Invalid issue ID'),
];

export const updateIssueValidation = [
  param('issueId').isMongoId().withMessage('Invalid issue ID'),
  body('title').optional().trim().isLength({ min: 3, max: 200 })
    .withMessage('Issue title must be between 3 and 200 characters'),
  body('description').optional().trim().isLength({ max: 5000 })
    .withMessage('Issue description must not exceed 5000 characters'),
  body('type').optional().isIn(['bug', 'feature', 'task'])
    .withMessage('Issue type must be bug, feature, or task'),
  body('status').optional().isIn(['backlog', 'todo', 'in_progress', 'done'])
    .withMessage('Issue status is invalid'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Issue priority is invalid'),
  body('assigneeId').optional({ nullable: true })
    .isMongoId().withMessage('Invalid assignee ID'),
  body().custom((value) => Object.keys(value || {}).length > 0)
    .withMessage('At least one issue field is required'),
  body().custom((value) => !['projectId', 'number', 'reporterId', 'sprintId', 'releaseId']
    .some((field) => Object.hasOwn(value || {}, field)))
    .withMessage('Project, issue number, reporter, sprint, and release cannot be changed here'),
];
