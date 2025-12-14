import express from 'express';
import {
  updateStock,
  bulkUpdateStock,
  getStockHistory,
  getLowStockAlert,
  getStockSummary,
} from '../controllers/stockController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.put('/:id', protect, authorize('admin', 'manager', 'staff'), updateStock);
router.post('/bulk', protect, authorize('admin', 'manager'), bulkUpdateStock);
router.get('/history/:productId', protect, getStockHistory);
router.get('/low-stock-alert', protect, getLowStockAlert);
router.get('/summary', protect, getStockSummary);

export default router;