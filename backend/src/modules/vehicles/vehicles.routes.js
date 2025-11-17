import express from 'express';
import { body, query } from 'express-validator';
import vehiclesController from './vehicles.controller.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validator.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/', vehiclesController.getAll);

router.get('/available', 
  [
    query('startDate').isISO8601().withMessage('Valid start date is required'),
    query('endDate').isISO8601().withMessage('Valid end date is required'),
    validate,
  ],
  vehiclesController.getAvailable
);

router.get('/check-availability',
  [
    query('vehicleId').isUUID().withMessage('Valid vehicle ID is required'),
    query('startDate').isISO8601().withMessage('Valid start date is required'),
    query('endDate').isISO8601().withMessage('Valid end date is required'),
    validate,
  ],
  vehiclesController.checkAvailability
);

router.get('/:id', vehiclesController.getById);

router.post(
  '/',
  authorize('OWNER', 'MANAGER'),
  [
    body('plate').notEmpty().withMessage('Plate number is required'),
    body('make').notEmpty().withMessage('Make is required'),
    body('model').notEmpty().withMessage('Model is required'),
    body('year').isInt({ min: 1900, max: 2100 }).withMessage('Valid year is required'),
    body('defaultPricePerDay').isDecimal().withMessage('Valid price per day is required'),
    body('depositAmount').isDecimal().withMessage('Valid deposit amount is required'),
    body('mileage').optional().isInt({ min: 0 }),
    body('status').optional().isIn(['AVAILABLE', 'RESERVED', 'RENTED', 'MAINTENANCE']),
    validate,
  ],
  vehiclesController.create
);

router.put(
  '/:id',
  authorize('OWNER', 'MANAGER'),
  [
    body('plate').optional().notEmpty(),
    body('make').optional().notEmpty(),
    body('model').optional().notEmpty(),
    body('year').optional().isInt({ min: 1900, max: 2100 }),
    body('defaultPricePerDay').optional().isDecimal(),
    body('depositAmount').optional().isDecimal(),
    body('mileage').optional().isInt({ min: 0 }),
    body('status').optional().isIn(['AVAILABLE', 'RESERVED', 'RENTED', 'MAINTENANCE']),
    validate,
  ],
  vehiclesController.update
);

router.delete('/:id', authorize('OWNER', 'MANAGER'), vehiclesController.delete);

export default router;
