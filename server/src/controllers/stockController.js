import Product from '../models/Product.js';
import StockHistory from '../models/StockHistory.js';
import { getPagination } from '../utils/helpers.js';

// @desc    Update stock
// @route   PUT /api/v1/stock/:id
// @access  Private (Admin/Manager/Staff)
export const updateStock = async (req, res, next) => {
  try {
    const { change, type, reason, notes } = req.body;
    
    if (!change || !type || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Please provide change, type, and reason',
      });
    }
    
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }
    
    // Calculate new stock
    const previousStock = product.stock;
    let newStock;
    
    if (type === 'in') {
      newStock = previousStock + Math.abs(change);
    } else if (type === 'out') {
      newStock = previousStock - Math.abs(change);
      
      // Check if stock would go negative
      if (newStock < 0) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock. Available: ${previousStock}`,
        });
      }
    } else {
      newStock = change;
    }
    
    // Update product stock
    product.stock = newStock;
    await product.save();
    
    // Create stock history record
    const stockHistory = await StockHistory.create({
      product: product._id,
      previousStock,
      newStock,
      change: Math.abs(change),
      type,
      reason,
      notes,
      createdBy: req.user.id,
    });
    
    res.status(200).json({
      success: true,
      data: {
        product: {
          id: product._id,
          name: product.name,
          sku: product.sku,
          previousStock,
          newStock,
        },
        stockHistory,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk update stock
// @route   POST /api/v1/stock/bulk
// @access  Private (Admin/Manager)
export const bulkUpdateStock = async (req, res, next) => {
  try {
    const { updates } = req.body;
    
    if (!Array.isArray(updates) || updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide updates array',
      });
    }
    
    const results = [];
    const errors = [];
    
    for (const update of updates) {
      try {
        const { productId, change, type, reason, notes } = update;
        
        const product = await Product.findById(productId);
        
        if (!product) {
          errors.push({
            productId,
            error: 'Product not found',
          });
          continue;
        }
        
        // Calculate new stock
        const previousStock = product.stock;
        let newStock;
        
        if (type === 'in') {
          newStock = previousStock + Math.abs(change);
        } else if (type === 'out') {
          newStock = previousStock - Math.abs(change);
          
          if (newStock < 0) {
            errors.push({
              productId,
              productName: product.name,
              error: `Insufficient stock. Available: ${previousStock}`,
            });
            continue;
          }
        } else {
          newStock = change;
        }
        
        // Update product
        product.stock = newStock;
        await product.save();
        
        // Create history
        const stockHistory = await StockHistory.create({
          product: product._id,
          previousStock,
          newStock,
          change: Math.abs(change),
          type,
          reason,
          notes,
          createdBy: req.user.id,
        });
        
        results.push({
          productId,
          productName: product.name,
          previousStock,
          newStock,
          success: true,
        });
      } catch (error) {
        errors.push({
          productId: update.productId,
          error: error.message,
        });
      }
    }
    
    res.status(200).json({
      success: true,
      results,
      errors,
      summary: {
        successful: results.length,
        failed: errors.length,
        total: updates.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get stock history for product
// @route   GET /api/v1/stock/history/:productId
// @access  Private
export const getStockHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, startDate, endDate, type } = req.query;
    
    const query = { product: req.params.productId };
    
    // Date range filter
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    // Type filter
    if (type) {
      query.type = type;
    }
    
    const { limit: pageLimit, offset } = getPagination(page, limit);
    
    const history = await StockHistory.find(query)
      .populate('createdBy', 'name')
      .populate('reference')
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(pageLimit);
    
    const total = await StockHistory.countDocuments(query);
    
    res.status(200).json({
      success: true,
      count: history.length,
      total,
      pagination: {
        page: parseInt(page),
        limit: pageLimit,
        pages: Math.ceil(total / pageLimit),
      },
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get low stock alert
// @route   GET /api/v1/stock/low-stock-alert
// @access  Private
export const getLowStockAlert = async (req, res, next) => {
  try {
    const products = await Product.find({
      isActive: true,
      $expr: { $lte: ['$stock', '$lowStockThreshold'] },
    })
    .populate('category', 'name')
    .sort({ stock: 1 });
    
    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get stock summary
// @route   GET /api/v1/stock/summary
// @access  Private
export const getStockSummary = async (req, res, next) => {
  try {
    const summary = await Product.aggregate([
      {
        $match: { isActive: true },
      },
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          totalStockValue: {
            $sum: { $multiply: ['$stock', '$cost'] },
          },
          totalStockItems: { $sum: '$stock' },
          outOfStock: {
            $sum: { $cond: [{ $eq: ['$stock', 0] }, 1, 0] },
          },
          lowStock: {
            $sum: {
              $cond: [
                { $and: [
                  { $gt: ['$stock', 0] },
                  { $lte: ['$stock', '$lowStockThreshold'] },
                ]},
                1,
                0,
              ],
            },
          },
        },
      },
    ]);
    
    const categorySummary = await Product.aggregate([
      {
        $match: { isActive: true },
      },
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'categoryInfo',
        },
      },
      {
        $unwind: '$categoryInfo',
      },
      {
        $group: {
          _id: '$category',
          categoryName: { $first: '$categoryInfo.name' },
          productCount: { $sum: 1 },
          totalStock: { $sum: '$stock' },
          stockValue: { $sum: { $multiply: ['$stock', '$cost'] } },
        },
      },
      {
        $sort: { stockValue: -1 },
      },
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        summary: summary[0] || {
          totalProducts: 0,
          totalStockValue: 0,
          totalStockItems: 0,
          outOfStock: 0,
          lowStock: 0,
        },
        byCategory: categorySummary,
      },
    });
  } catch (error) {
    next(error);
  }
};