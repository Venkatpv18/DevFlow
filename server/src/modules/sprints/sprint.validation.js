import { body, param, query } from 'express-validator';

const sprintFields = ['name', 'goal', 'startDate', 'endDate'];

export const projectSprintsValidation = [
  param('projectId').isMongoId().withMessage('Invalid project ID'),
  query('page').optional().isInt({ min: 1, max: 100000 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
];

export const createSprintValidation = [
  param('projectId').isMongoId().withMessage('Invalid project ID'),
  body('name').trim().isLength({ min: 3, max: 100 })
    .withMessage('Sprint name must be between 3 and 100 characters'),
  body('goal').optional().trim().isLength({ max: 1000 })
    .withMessage('Sprint goal must not exceed 1000 characters'),
  body('startDate').isISO8601().withMessage('Sprint start date must be a valid ISO date'),
  body('endDate').isISO8601().withMessage('Sprint end date must be a valid ISO date'),
  body().custom((_value, { req }) => (
    Date.parse(req.body.startDate) < Date.parse(req.body.endDate)
  )).withMessage('Sprint end date must be after its start date'),
  body().custom((value) => !['projectId', 'status']
    .some((field) => Object.hasOwn(value || {}, field)))
    .withMessage('Project and sprint status are server-managed'),
  body().custom((value) => Object.keys(value || {}).every((field) => sprintFields.includes(field)))
    .withMessage('Sprint contains unsupported fields'),
];

export const sprintIdParamValidation = [
  param('sprintId').isMongoId().withMessage('Invalid sprint ID'),
];

export const updateSprintValidation = [
  param('sprintId').isMongoId().withMessage('Invalid sprint ID'),
  body('name').optional().trim().isLength({ min: 3, max: 100 })
    .withMessage('Sprint name must be between 3 and 100 characters'),
  body('goal').optional().trim().isLength({ max: 1000 })
    .withMessage('Sprint goal must not exceed 1000 characters'),
  body('startDate').optional().isISO8601().withMessage('Sprint start date must be a valid ISO date'),
  body('endDate').optional().isISO8601().withMessage('Sprint end date must be a valid ISO date'),
  body().custom((value) => sprintFields.some((field) => Object.hasOwn(value || {}, field)))
    .withMessage('At least one sprint field is required'),
  body().custom((value) => !['projectId', 'status']
    .some((field) => Object.hasOwn(value || {}, field)))
    .withMessage('Project and sprint status are managed by sprint actions'),
  body().custom((value) => Object.keys(value || {}).every((field) => sprintFields.includes(field)))
    .withMessage('Sprint contains unsupported fields'),
];

export const addIssueToSprintValidation = [
  param('sprintId').isMongoId().withMessage('Invalid sprint ID'),
  body('issueId').isMongoId().withMessage('Invalid issue ID'),
  body().custom((value) => Object.keys(value || {}).every((field) => field === 'issueId'))
    .withMessage('Only an issue ID may be provided'),
];

export const sprintIssueParamValidation = [
  param('sprintId').isMongoId().withMessage('Invalid sprint ID'),
  param('issueId').isMongoId().withMessage('Invalid issue ID'),
];

export const moveSprintIssueValidation = [
  ...sprintIssueParamValidation,
  body('status').isIn(['backlog', 'todo', 'in_progress', 'done'])
    .withMessage('Issue status is invalid'),
  body().custom((value) => Object.keys(value || {}).every((field) => field === 'status'))
    .withMessage('Only issue status may be changed on the board'),
];
