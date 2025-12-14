import Invoice from '../models/Invoice.js';
import Product from '../models/Product.js';
import StockHistory from '../models/StockHistory.js';
import { generateInvoiceNumber, calculateInvoiceTotals } from '../utils/generateInvoice.js';
import { getPagination } from '../utils/helpers.js';

// @desc    Create new invoice
// @route   POST /api/v1/invoices
// @access  Private
// controllers/invoiceController.js - Fixed createInvoice function
export const createInvoice = async (req, res, next) => {
  try {
    const { customer, items, paymentMethod, paymentStatus, notes, tax, discount } = req.body;
    
    console.log('Creating invoice with data:', {
      customer,
      itemsCount: items?.length,
      paymentMethod,
      paymentStatus,
      notes,
      tax,
      discount
    });
    
    // Validate items
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invoice must have at least one item',
      });
    }
    
    // Generate invoice number
    const invoiceNumber = await generateInvoiceNumber();
    console.log('Generated invoice number:', invoiceNumber);
    
    // Process items and calculate totals
    const processedItems = [];
    let subtotal = 0;
    
    // First, validate all products and check stock
    for (const item of items) {
      const product = await Product.findById(item.product);
      
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.product}`,
        });
      }
      
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}`,
        });
      }
    }
    
    // Now update stock and create invoice
    for (const item of items) {
      const product = await Product.findById(item.product);
      
      const price = item.price || product.price;
      const itemDiscount = item.discount || 0;
      const itemTotal = (price * item.quantity) - itemDiscount;
      
      processedItems.push({
        product: product._id,
        quantity: item.quantity,
        price,
        discount: itemDiscount,
        total: itemTotal,
      });
      
      subtotal += itemTotal;
      
      // Store original stock before update
      const previousStock = product.stock;
      
      // Update product stock
      product.stock -= item.quantity;
      await product.save();
      
      console.log(`Updated product ${product.name} stock: ${previousStock} -> ${product.stock}`);
      
      // Record stock history
      try {
        await StockHistory.create({
          product: product._id,
          previousStock: previousStock,
          newStock: product.stock,
          change: item.quantity,
          type: 'out',
          reason: 'Sale',
          reference: invoiceNumber, // This is now a string
          referenceModel: 'Invoice',
          notes: `Sold in invoice ${invoiceNumber}`,
          createdBy: req.user.id,
        });
        console.log(`Created stock history for product ${product.name}`);
      } catch (historyError) {
        console.error('Error creating stock history:', historyError);
        // Don't fail the whole invoice if stock history fails
      }
    }
    
    // Calculate final totals
    const totals = calculateInvoiceTotals(processedItems, tax || 0, discount || 0);
    
    // Create invoice
    const invoice = await Invoice.create({
      invoiceNumber,
      customer: {
        name: customer?.name || 'Walk-in Customer',
        email: customer?.email || '',
        phone: customer?.phone || '',
        address: customer?.address || '',
      },
      items: processedItems,
      subtotal: totals.subtotal,
      tax: totals.tax,
      discount: totals.discount,
      total: totals.total,
      paymentMethod: paymentMethod || 'cash',
      paymentStatus: paymentStatus || 'pending',
      notes: notes || '',
      createdBy: req.user.id,
      status: 'completed',
    });
    
    console.log('Invoice created successfully:', invoice._id);
    
    // Populate and return
    const populatedInvoice = await Invoice.findById(invoice._id)
      .populate('items.product', 'name sku price')
      .populate('createdBy', 'name');
    
    res.status(201).json({
      success: true,
      data: populatedInvoice,
    });
  } catch (error) {
    console.error('Error in createInvoice:', error);
    next(error);
  }
};

// @desc    Get all invoices
// @route   GET /api/v1/invoices
// @access  Private
export const getInvoices = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, startDate, endDate, status, paymentStatus, search } = req.query;
    
    const query = {};
    
    // Date range filter
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    // Status filter
    if (status) {
      query.status = status;
    }
    
    // Payment status filter
    if (paymentStatus) {
      query.paymentStatus = paymentStatus;
    }
    
    // Search by invoice number or customer name
    if (search) {
      query.$or = [
        { invoiceNumber: { $regex: search, $options: 'i' } },
        { 'customer.name': { $regex: search, $options: 'i' } },
        { 'customer.email': { $regex: search, $options: 'i' } },
        { 'customer.phone': { $regex: search, $options: 'i' } },
      ];
    }
    
    const { limit: pageLimit, offset } = getPagination(page, limit);
    
    const invoices = await Invoice.find(query)
      .populate('items.product', 'name sku')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(pageLimit);
    
    const total = await Invoice.countDocuments(query);
    
    // Calculate summary
    const summary = await Invoice.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$total' },
          totalInvoices: { $sum: 1 },
          averageInvoice: { $avg: '$total' },
        },
      },
    ]);
    
    res.status(200).json({
      success: true,
      count: invoices.length,
      total,
      summary: summary[0] || {
        totalAmount: 0,
        totalInvoices: 0,
        averageInvoice: 0,
      },
      pagination: {
        page: parseInt(page),
        limit: pageLimit,
        pages: Math.ceil(total / pageLimit),
      },
      data: invoices,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single invoice
// @route   GET /api/v1/invoices/:id
// @access  Private
export const getInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('items.product', 'name sku price cost')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name');
    
    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }
    
    res.status(200).json({
      success: true,
      data: invoice,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update invoice payment status
// @route   PUT /api/v1/invoices/:id/payment
// @access  Private (Admin/Manager)
export const updatePaymentStatus = async (req, res, next) => {
  try {
    const { paymentStatus, notes } = req.body;
    
    const invoice = await Invoice.findById(req.params.id);
    
    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }
    
    invoice.paymentStatus = paymentStatus || invoice.paymentStatus;
    invoice.notes = notes || invoice.notes;
    invoice.updatedBy = req.user.id;
    
    await invoice.save();
    
    res.status(200).json({
      success: true,
      data: invoice,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel invoice
// @route   PUT /api/v1/invoices/:id/cancel
// @access  Private (Admin/Manager)
export const cancelInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    
    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }
    
    if (invoice.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Invoice is already cancelled',
      });
    }
    
    // Restore stock for each item
    for (const item of invoice.items) {
      const product = await Product.findById(item.product);
      
      if (product) {
        product.stock += item.quantity;
        await product.save();
        
        // Record stock history
        await StockHistory.create({
          product: product._id,
          previousStock: product.stock - item.quantity,
          newStock: product.stock,
          change: item.quantity,
          type: 'in',
          reason: 'Invoice cancellation',
          reference: invoice.invoiceNumber,
          referenceModel: 'Invoice',
          notes: `Invoice ${invoice.invoiceNumber} cancelled`,
          createdBy: req.user.id,
        });
      }
    }
    
    invoice.status = 'cancelled';
    invoice.updatedBy = req.user.id;
    await invoice.save();
    
    res.status(200).json({
      success: true,
      message: 'Invoice cancelled successfully',
      data: invoice,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get today's invoices
// @route   GET /api/v1/invoices/today
// @access  Private
export const getTodayInvoices = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const invoices = await Invoice.find({
      createdAt: { $gte: today, $lt: tomorrow },
      status: 'completed',
    })
    .populate('items.product', 'name')
    .populate('createdBy', 'name')
    .sort({ createdAt: -1 });
    
    // Calculate today's summary
    const summary = await Invoice.aggregate([
      {
        $match: {
          createdAt: { $gte: today, $lt: tomorrow },
          status: 'completed',
        },
      },
      {
        $group: {
          _id: null,
          totalSales: { $sum: '$total' },
          totalInvoices: { $sum: 1 },
          averageSale: { $avg: '$total' },
          totalItems: { $sum: { $size: '$items' } },
        },
      },
    ]);
    
    res.status(200).json({
      success: true,
      count: invoices.length,
      summary: summary[0] || {
        totalSales: 0,
        totalInvoices: 0,
        averageSale: 0,
        totalItems: 0,
      },
      data: invoices,
    });
  } catch (error) {
    next(error);
  }
};