import { body } from 'express-validator';

export const registerValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('A valid email is required')
    .bail()
    .customSanitizer((email) => email.toLowerCase()),
  body('password')
    .isLength({ min: 10, max: 72 })
    .withMessage('Password must be between 10 and 72 characters')
    .bail()
    .custom((password) => Buffer.byteLength(password, 'utf8') <= 72)
    .withMessage('Password must not exceed 72 bytes'),
];

export const loginValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('A valid email is required')
    .bail()
    .customSanitizer((email) => email.toLowerCase()),
  body('password')
    .isLength({ min: 1, max: 72 })
    .withMessage('Password is required')
    .bail()
    .custom((password) => Buffer.byteLength(password, 'utf8') <= 72)
    .withMessage('Password must not exceed 72 bytes'),
];
