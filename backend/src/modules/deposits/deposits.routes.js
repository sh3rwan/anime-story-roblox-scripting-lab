import express from 'express';
import { body } from 'express-validator';
import depositsController from './deposits.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { validate } from '../../middleware/validator.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/', depositsController.getAll);

router.get('/summary', depositsController.getSummary);

router.get('/contract/:contractId', depositsController.getByContractId);

router.post(
  '/:contractId/adjust',
  [
    body('amount').isDecimal().withMessage('Valid amount is required'),
    body('type')
      .isIn(['HOLD', 'PARTIAL_REFUND', 'FULL_REFUND', 'DEDUCTION'])
      .withMessage('Valid transaction type is required'),
    body('notes').optional().isString(),
    validate,
  ],
  depositsController.adjust
);

export default router;
