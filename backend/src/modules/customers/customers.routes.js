import express from 'express';
import { body, query } from 'express-validator';
import customersController from './customers.controller.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validator.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/', customersController.getAll);

router.get('/search/phone',
  [
    query('phone').notEmpty().withMessage('Phone number is required'),
    validate,
  ],
  customersController.searchByPhone
);

router.get('/search/passport',
  [
    query('passport').notEmpty().withMessage('Passport number is required'),
    validate,
  ],
  customersController.searchByPassport
);

router.get('/:id', customersController.getById);

router.get('/:id/history', customersController.getRentalHistory);

router.post(
  '/',
  [
    body('fullName').notEmpty().withMessage('Full name is required'),
    body('phones').isArray({ min: 1 }).withMessage('At least one phone number is required'),
    body('email').optional().isEmail(),
    body('passportNumber').optional().notEmpty(),
    body('passportExpiry').optional().isISO8601(),
    body('licenseNumber').optional().notEmpty(),
    body('licenseExpiry').optional().isISO8601(),
    body('licenseCountry').optional().notEmpty(),
    validate,
  ],
  customersController.create
);

router.put(
  '/:id',
  [
    body('fullName').optional().notEmpty(),
    body('phones').optional().isArray({ min: 1 }),
    body('email').optional().isEmail(),
    body('passportExpiry').optional().isISO8601(),
    body('licenseExpiry').optional().isISO8601(),
    validate,
  ],
  customersController.update
);

router.delete('/:id', authorize('OWNER', 'MANAGER'), customersController.delete);

export default router;
