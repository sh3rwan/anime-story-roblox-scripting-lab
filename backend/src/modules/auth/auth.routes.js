import express from 'express';
import { body } from 'express-validator';
import authController from './auth.controller.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validator.js';

const router = express.Router();

// Public routes
router.post(
  '/register',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('fullName').notEmpty().withMessage('Full name is required'),
    body('role').optional().isIn(['OWNER', 'MANAGER', 'CLERK', 'VIEWER']),
    validate,
  ],
  authController.register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    validate,
  ],
  authController.login
);

// Protected routes
router.get('/profile', authenticate, authController.getProfile);

router.post(
  '/change-password',
  authenticate,
  [
    body('oldPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
    validate,
  ],
  authController.changePassword
);

// Admin routes
router.get('/users', authenticate, authorize('OWNER', 'MANAGER'), authController.getUsers);

router.put(
  '/users/:id',
  authenticate,
  authorize('OWNER', 'MANAGER'),
  [
    body('fullName').optional().notEmpty(),
    body('role').optional().isIn(['OWNER', 'MANAGER', 'CLERK', 'VIEWER']),
    body('isActive').optional().isBoolean(),
    validate,
  ],
  authController.updateUser
);

router.delete('/users/:id', authenticate, authorize('OWNER'), authController.deleteUser);

export default router;
