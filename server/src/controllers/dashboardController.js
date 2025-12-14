import Invoice from '../models/Invoice.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import User from '../models/User.js';

// @desc    Get dashboard statistics
// @route   GET /api/v1/dashboard/stats
// @access  Private
export const getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const lastMonth = new Date(today);
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    
    // Today's sales
    const todaySales = await Invoice.aggregate([
      {
        $match: {
          createdAt: { $gte: today },
          status: 'completed',
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$total' },
          count: { $sum: 1 },
          average: { $avg: '$total' },
        },
      },
    ]);
    
    // Yesterday's sales
    const yesterdaySales = await Invoice.aggregate([
      {
        $match: {
          createdAt: { $gte: yesterday, $lt: today },
          status: 'completed',
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$total' },
        },
      },
    ]);
    
    // This month's sales
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthlySales = await Invoice.aggregate([
      {
        $match: {
          createdAt: { $gte: firstDayOfMonth },
          status: 'completed',
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$total' },
          count: { $sum: 1 },
        },
      },
    ]);
    
    // Total products
    const totalProducts = await Product.countDocuments({ isActive: true });
    
    // Low stock products
    const lowStockProducts = await Product.countDocuments({
      isActive: true,
      $expr: { $lte: ['$stock', '$lowStockThreshold'] },
    });
    
    // Out of stock products
    const outOfStockProducts = await Product.countDocuments({
      isActive: true,
      stock: { $lte: 0 },
    });
    
    // Total categories
    const totalCategories = await Category.countDocuments({ isActive: true });
    
    // Recent invoices
    const recentInvoices = await Invoice.find({ status: 'completed' })
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(5);
    
    // Top selling products (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const topProducts = await Invoice.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo },
          status: 'completed',
        },
      },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          totalSold: { $sum: '$items.quantity' },
          totalRevenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } },
        },
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: '$product' },
      {
        $project: {
          productId: '$_id',
          productName: '$product.name',
          sku: '$product.sku',
          totalSold: 1,
          totalRevenue: 1,
          _id: 0,
        },
      },
      { $sort: { totalSold: -1 } },
      { $limit: 10 },
    ]);
    
    // Sales by category
    const salesByCategory = await Invoice.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo },
          status: 'completed',
        },
      },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: '$product' },
      {
        $lookup: {
          from: 'categories',
          localField: 'product.category',
          foreignField: '_id',
          as: 'category',
        },
      },
      { $unwind: '$category' },
      {
        $group: {
          _id: '$category._id',
          categoryName: { $first: '$category.name' },
          totalSales: { $sum: '$items.total' },
          totalQuantity: { $sum: '$items.quantity' },
        },
      },
      { $sort: { totalSales: -1 } },
    ]);
    
    // Daily sales for last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const dailySales = await Invoice.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
          status: 'completed',
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          totalSales: { $sum: '$total' },
          invoiceCount: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        summary: {
          todaySales: todaySales[0] || { total: 0, count: 0, average: 0 },
          yesterdaySales: yesterdaySales[0]?.total || 0,
          monthlySales: monthlySales[0] || { total: 0, count: 0 },
          totalProducts,
          lowStockProducts,
          outOfStockProducts,
          totalCategories,
        },
        recentInvoices,
        topProducts,
        salesByCategory,
        dailySales,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get sales report
// @route   GET /api/v1/dashboard/sales-report
// @access  Private (Admin/Manager)
export const getSalesReport = async (req, res, next) => {
  try {
    const { startDate, endDate, groupBy = 'day' } = req.query;
    
    const matchStage = { status: 'completed' };
    
    if (startDate || endDate) {
      matchStage.createdAt = {};
      if (startDate) matchStage.createdAt.$gte = new Date(startDate);
      if (endDate) matchStage.createdAt.$lte = new Date(endDate);
    }
    
    let dateFormat = '%Y-%m-%d';
    if (groupBy === 'month') dateFormat = '%Y-%m';
    if (groupBy === 'year') dateFormat = '%Y';
    if (groupBy === 'hour') dateFormat = '%Y-%m-%d %H:00';
    
    const salesReport = await Invoice.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            $dateToString: { format: dateFormat, date: '$createdAt' },
          },
          totalSales: { $sum: '$total' },
          totalInvoices: { $sum: 1 },
          averageSale: { $avg: '$total' },
          totalItems: {
            $sum: { $size: '$items' },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    
    // Payment method breakdown
    const paymentMethodBreakdown = await Invoice.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$paymentMethod',
          totalSales: { $sum: '$total' },
          count: { $sum: 1 },
        },
      },
      { $sort: { totalSales: -1 } },
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        salesReport,
        paymentMethodBreakdown,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get inventory overview
// @route   GET /api/v1/dashboard/inventory-overview
// @access  Private
export const getInventoryOverview = async (req, res, next) => {
  try {
    const inventorySummary = await Product.aggregate([
      {
        $match: { isActive: true },
      },
      {
        $group: {
          _id: null,
          totalValue: {
            $sum: { $multiply: ['$stock', '$cost'] },
          },
          totalStock: { $sum: '$stock' },
          averageStock: { $avg: '$stock' },
          productCount: { $sum: 1 },
        },
      },
    ]);
    
    const stockStatus = await Product.aggregate([
      {
        $match: { isActive: true },
      },
      {
        $bucket: {
          groupBy: {
            $cond: [
              { $eq: ['$stock', 0] },
              'Out of Stock',
              {
                $cond: [
                  { $lte: ['$stock', '$lowStockThreshold'] },
                  'Low Stock',
                  'In Stock',
                ],
              },
            ],
          },
          boundaries: ['Out of Stock', 'Low Stock', 'In Stock'],
          default: 'Other',
          output: {
            count: { $sum: 1 },
            totalValue: {
              $sum: { $multiply: ['$stock', '$cost'] },
            },
          },
        },
      },
    ]);
    
    const topValuedProducts = await Product.find({ isActive: true })
      .populate('category', 'name')
      .sort({ stock: -1 })
      .limit(10);
    
    res.status(200).json({
      success: true,
      data: {
        summary: inventorySummary[0] || {
          totalValue: 0,
          totalStock: 0,
          averageStock: 0,
          productCount: 0,
        },
        stockStatus,
        topValuedProducts,
      },
    });
  } catch (error) {
    next(error);
  }
};