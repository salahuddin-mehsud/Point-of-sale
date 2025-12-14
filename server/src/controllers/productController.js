import Product from '../models/Product.js';
import Category from '../models/Category.js';
import StockHistory from '../models/StockHistory.js';
import { getPagination } from '../utils/helpers.js';

// @desc    Get all products
// @route   GET /api/v1/products
// @access  Private
export const getProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, category, minPrice, maxPrice, sort, inStock } = req.query;
    
    // Build query
    const query = {};
    
    // Search by name, SKU, or description
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    
    // Filter by category
    if (category) {
      query.category = category;
    }
    
    // Filter by price range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }
    
    // Filter by stock
    if (inStock === 'true') {
      query.stock = { $gt: 0 };
    } else if (inStock === 'false') {
      query.stock = { $lte: 0 };
    }
    
    // Only show active products
    query.isActive = true;
    
    // Pagination
    const { limit: pageLimit, offset } = getPagination(page, limit);
    
    // Sort
    let sortOption = { createdAt: -1 };
    if (sort) {
      const [field, order] = sort.split(':');
      sortOption = { [field]: order === 'desc' ? -1 : 1 };
    }
    
    // Execute query with pagination
    const products = await Product.find(query)
      .populate('category', 'name')
      .populate('createdBy', 'name')
      .sort(sortOption)
      .skip(offset)
      .limit(pageLimit);
    
    // Get total count
    const total = await Product.countDocuments(query);
    
    res.status(200).json({
      success: true,
      count: products.length,
      total,
      pagination: {
        page: parseInt(page),
        limit: pageLimit,
        pages: Math.ceil(total / pageLimit),
      },
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product
// @route   GET /api/v1/products/:id
// @access  Private
export const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name description')
      .populate('createdBy', 'name email');
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }
    
    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};


export const createProduct = async (req, res, next) => {
  try {
    console.log('Creating product with data:', req.body);
    
    // Check if SKU already exists
    const existingProduct = await Product.findOne({ sku: req.body.sku });
    if (existingProduct) {
      return res.status(400).json({
        success: false,
        message: 'SKU already exists',
      });
    }
    
    // Check if category exists
    const category = await Category.findById(req.body.category);
    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Category not found',
      });
    }
    
    // Add createdBy
    req.body.createdBy = req.user.id;
    
    // Clean up the data to ensure proper types
    const productData = {
      name: req.body.name,
      sku: req.body.sku,
      description: req.body.description || '',
      category: req.body.category,
      price: parseFloat(req.body.price) || 0,
      cost: parseFloat(req.body.cost) || 0,
      stock: parseInt(req.body.stock) || 0,
      lowStockThreshold: parseInt(req.body.lowStockThreshold) || 10,
      unit: req.body.unit || 'piece',
      barcode: req.body.barcode || '',
      createdBy: req.user.id,
    };
    
    // Handle image if provided
    if (req.body.image && req.body.image.url) {
      productData.image = {
        url: req.body.image.url || '',
        publicId: req.body.image.publicId || '',
      };
    }
    
    console.log('Cleaned product data:', productData);
    
    // Create product
    const product = await Product.create(productData);
    
    console.log('Product created successfully:', product._id);
    
    // If initial stock is provided, create stock history
    if (productData.stock > 0) {
      await StockHistory.create({
        product: product._id,
        previousStock: 0,
        newStock: productData.stock,
        change: productData.stock,
        type: 'in',
        reason: 'Initial stock',
        notes: 'Product created with initial stock',
        createdBy: req.user.id,
      });
    }
    
    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error('Error creating product:', error);
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/v1/products/:id
// @access  Private (Admin/Manager)
export const updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }
    
    // Check if SKU is being changed and if it already exists
    if (req.body.sku && req.body.sku !== product.sku) {
      const existingProduct = await Product.findOne({ sku: req.body.sku });
      if (existingProduct) {
        return res.status(400).json({
          success: false,
          message: 'SKU already exists',
        });
      }
    }
    
    // Check if category exists
    if (req.body.category) {
      const category = await Category.findById(req.body.category);
      if (!category) {
        return res.status(400).json({
          success: false,
          message: 'Category not found',
        });
      }
    }
    
    // Track stock changes
    if (req.body.stock !== undefined && req.body.stock !== product.stock) {
      const change = req.body.stock - product.stock;
      const type = change > 0 ? 'in' : 'out';
      
      await StockHistory.create({
        product: product._id,
        previousStock: product.stock,
        newStock: req.body.stock,
        change: Math.abs(change),
        type,
        reason: 'Manual adjustment',
        notes: req.body.stockNotes || 'Stock updated manually',
        createdBy: req.user.id,
      });
    }
    
    product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    
    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/v1/products/:id
// @access  Private (Admin)
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }
    
    // Soft delete - set isActive to false
    product.isActive = false;
    await product.save();
    
    res.status(200).json({
      success: true,
      message: 'Product deactivated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get low stock products
// @route   GET /api/v1/products/low-stock
// @access  Private
export const getLowStockProducts = async (req, res, next) => {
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

// @desc    Get products by category
// @route   GET /api/v1/products/category/:categoryId
// @access  Private
export const getProductsByCategory = async (req, res, next) => {
  try {
    const products = await Product.find({
      category: req.params.categoryId,
      isActive: true,
      stock: { $gt: 0 },
    })
    .populate('category', 'name')
    .sort({ name: 1 });
    
    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    next(error);
  }
};