import express from 'express';
import {
  getDashboardStats,
  getSalesReport,
  getInventoryOverview,
} from '../controllers/dashboardController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/stats', protect, getDashboardStats);
router.get('/sales-report', protect, authorize('admin', 'manager'), getSalesReport);
router.get('/inventory-overview', protect, getInventoryOverview);

export default router;