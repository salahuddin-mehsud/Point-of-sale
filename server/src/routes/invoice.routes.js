import express from 'express';
import {
  createInvoice,
  getInvoices,
  getInvoice,
  updatePaymentStatus,
  cancelInvoice,
  getTodayInvoices,
} from '../controllers/invoiceController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getInvoices);
router.get('/today', protect, getTodayInvoices);
router.get('/:id', protect, getInvoice);
router.post('/', protect, createInvoice);
router.put('/:id/payment', protect, authorize('admin', 'manager'), updatePaymentStatus);
router.put('/:id/cancel', protect, authorize('admin', 'manager'), cancelInvoice);

export default router;