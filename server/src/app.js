import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';

import { corsOptions } from './config/cors.js';
import errorHandler from './middleware/errorHandler.js';

// Import routes
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import categoryRoutes from './routes/category.routes.js';
import stockRoutes from './routes/stock.routes.js';
import invoiceRoutes from './routes/invoice.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import uploadRoutes from './routes/upload.routes.js';

dotenv.config();

const app = express();

// Security middleware
app.use(helmet());
app.use(cors(corsOptions));



// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));


// Compression
app.use(compression());

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/stock', stockRoutes);
app.use('/api/v1/invoices', invoiceRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/upload', uploadRoutes);


// Add this after your routes and before the global error handler
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
});

// Development error handler - prints stack trace
if (process.env.NODE_ENV === 'development') {
  app.use((err, req, res, next) => {
    console.error('🔥 Server Error Details:');
    console.error(err.stack); // This will show you exactly where the error is
    res.status(err.status || 500).json({
      success: false,
      error: {
        message: err.message,
        stack: err.stack, // Send stack trace in development
        originalUrl: req.originalUrl,
      },
    });
  });
}

// Production error handler - no stack traces leaked to user
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    success: false,
    error: {
      message: err.message || 'Internal Server Error',
    },
  });
});
// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});



// Global error handler
app.use(errorHandler);

export default app;