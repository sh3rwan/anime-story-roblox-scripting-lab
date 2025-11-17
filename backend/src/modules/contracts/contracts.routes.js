import express from 'express';
import { body } from 'express-validator';
import contractsController from './contracts.controller.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validator.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/', contractsController.getAll);

router.get('/overdue', contractsController.getOverdue);

router.get('/:id', contractsController.getById);

router.post(
  '/',
  [
    body('customerId').isUUID().withMessage('Valid customer ID is required'),
    body('vehicleId').isUUID().withMessage('Valid vehicle ID is required'),
    body('startDatetime').isISO8601().withMessage('Valid start date is required'),
    body('endDatetime').isISO8601().withMessage('Valid end date is required'),
    body('pricePerDay').isDecimal().withMessage('Valid price per day is required'),
    body('depositAmount').isDecimal().withMessage('Valid deposit amount is required'),
    validate,
  ],
  contractsController.create
);

router.put(
  '/:id',
  authorize('OWNER', 'MANAGER'),
  contractsController.update
);

router.post(
  '/:id/complete',
  [
    body('depositRefundAmount').optional().isDecimal(),
    body('depositDeductionAmount').optional().isDecimal(),
    body('mileageOnReturn').optional().isInt({ min: 0 }),
    validate,
  ],
  contractsController.complete
);

router.post('/:id/cancel', authorize('OWNER', 'MANAGER'), contractsController.cancel);

router.post('/:id/generate-pdf', contractsController.generatePDF);

router.get('/:id/download-pdf', contractsController.downloadPDF);

export default router;
