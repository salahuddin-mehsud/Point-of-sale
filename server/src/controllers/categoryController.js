import mongoose from 'mongoose';
import Category from '../models/Category.js';

// @desc    Get all categories
// @route   GET /api/v1/categories
// @access  Private
// controllers/categoryController.js - Update getCategories function
export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true })
      .populate('parentCategory', 'name')
      .populate('createdBy', 'name')
      .sort({ name: 1 });
    
    // Manually add product count to each category
    const categoriesWithProductCount = await Promise.all(
      categories.map(async (category) => {
        const productCount = await mongoose.model('Product').countDocuments({
          category: category._id,
          isActive: true,
        });
        
        return {
          ...category.toObject(),
          productCount,
        };
      })
    );
    
    res.status(200).json({
      success: true,
      count: categoriesWithProductCount.length,
      data: categoriesWithProductCount,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single category
// @route   GET /api/v1/categories/:id
// @access  Private
export const getCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id)
      .populate('parentCategory', 'name')
      .populate('createdBy', 'name');
    
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }
    
    res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new category
// @route   POST /api/v1/categories
// @access  Private (Admin/Manager)
export const createCategory = async (req, res, next) => {
  try {
    // Check if category already exists
    const existingCategory = await Category.findOne({
      name: { $regex: new RegExp(`^${req.body.name}$`, 'i') },
      isActive: true,
    });
    
    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: 'Category with this name already exists',
      });
    }
    
    // Check parent category if provided
    if (req.body.parentCategory) {
      const parentCategory = await Category.findById(req.body.parentCategory);
      if (!parentCategory) {
        return res.status(400).json({
          success: false,
          message: 'Parent category not found',
        });
      }
    }
    
    // Add createdBy
    req.body.createdBy = req.user.id;
    
    const category = await Category.create(req.body);
    
    res.status(201).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update category
// @route   PUT /api/v1/categories/:id
// @access  Private (Admin/Manager)
export const updateCategory = async (req, res, next) => {
  try {
    let category = await Category.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }
    
    // Check if name is being changed and if it already exists
    if (req.body.name && req.body.name !== category.name) {
      const existingCategory = await Category.findOne({
        name: { $regex: new RegExp(`^${req.body.name}$`, 'i') },
        isActive: true,
        _id: { $ne: req.params.id },
      });
      
      if (existingCategory) {
        return res.status(400).json({
          success: false,
          message: 'Category with this name already exists',
        });
      }
    }
    
    // Check parent category if provided
    if (req.body.parentCategory && req.body.parentCategory !== category.parentCategory?.toString()) {
      // Prevent setting self as parent
      if (req.body.parentCategory === req.params.id) {
        return res.status(400).json({
          success: false,
          message: 'Category cannot be its own parent',
        });
      }
      
      const parentCategory = await Category.findById(req.body.parentCategory);
      if (!parentCategory) {
        return res.status(400).json({
          success: false,
          message: 'Parent category not found',
        });
      }
    }
    
    category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    
    res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete category
// @route   DELETE /api/v1/categories/:id
// @access  Private (Admin)
export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }
    
    // Check if category has products
    const Product = mongoose.model('Product');
    const productCount = await Product.countDocuments({
      category: category._id,
      isActive: true,
    });
    
    if (productCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category with ${productCount} active products. Deactivate products first.`,
      });
    }
    
    // Soft delete
    category.isActive = false;
    await category.save();
    
    res.status(200).json({
      success: true,
      message: 'Category deactivated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get category hierarchy
// @route   GET /api/v1/categories/hierarchy
// @access  Private
export const getCategoryHierarchy = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true })
      .populate('parentCategory', 'name')
      .sort({ name: 1 });
    
    // Build hierarchy
    const hierarchy = [];
    const categoryMap = {};
    
    // First pass: create map
    categories.forEach(category => {
      categoryMap[category._id] = {
        ...category.toObject(),
        subcategories: [],
      };
    });
    
    // Second pass: build hierarchy
    categories.forEach(category => {
      if (category.parentCategory) {
        if (categoryMap[category.parentCategory._id]) {
          categoryMap[category.parentCategory._id].subcategories.push(categoryMap[category._id]);
        }
      } else {
        hierarchy.push(categoryMap[category._id]);
      }
    });
    
    res.status(200).json({
      success: true,
      data: hierarchy,
    });
  } catch (error) {
    next(error);
  }
};