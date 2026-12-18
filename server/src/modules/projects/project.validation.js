import { body, param, query } from 'express-validator';

const projectIdValidation = param('projectId').isMongoId().withMessage('Invalid project ID');

export const listProjectsValidation = [
  query('page').optional().isInt({ min: 1, max: 100000 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('status').optional().isIn(['active', 'archived']),
];

export const createProjectValidation = [
  body('name').trim().isLength({ min: 3, max: 100 })
    .withMessage('Project name must be between 3 and 100 characters'),
  body('key').trim().toUpperCase().matches(/^[A-Z0-9][A-Z0-9-]{1,11}$/)
    .withMessage('Project key must be 2–12 letters, numbers, or hyphens'),
  body('description').optional().trim().isLength({ max: 1000 })
    .withMessage('Project description must not exceed 1000 characters'),
];

export const projectIdParamValidation = [projectIdValidation];

export const updateProjectValidation = [
  projectIdValidation,
  body('name').optional().trim().isLength({ min: 3, max: 100 })
    .withMessage('Project name must be between 3 and 100 characters'),
  body('description').optional().trim().isLength({ max: 1000 })
    .withMessage('Project description must not exceed 1000 characters'),
  body('status').optional().isIn(['active', 'archived'])
    .withMessage('Project status must be active or archived'),
  body().custom((value) => Object.keys(value || {}).length > 0)
    .withMessage('At least one project field is required'),
];

export const addMemberValidation = [
  projectIdValidation,
  body('email').trim().isEmail().withMessage('A valid email is required')
    .bail().customSanitizer((email) => email.toLowerCase()),
  body('role').optional().isIn(['owner', 'member'])
    .withMessage('Role must be owner or member'),
];

export const updateMemberValidation = [
  projectIdValidation,
  param('userId').isMongoId().withMessage('Invalid user ID'),
  body('role').isIn(['owner', 'member']).withMessage('Role must be owner or member'),
];

export const removeMemberValidation = [
  projectIdValidation,
  param('userId').isMongoId().withMessage('Invalid user ID'),
];
