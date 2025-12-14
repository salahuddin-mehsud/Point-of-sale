import mongoose from 'mongoose';

const stockHistorySchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    previousStock: {
      type: Number,
      required: true,
    },
    newStock: {
      type: Number,
      required: true,
    },
    change: {
      type: Number,
      required: true,
    },
    type: {
      type: String,
      enum: ['in', 'out', 'adjustment', 'transfer', 'damage', 'return'],
      required: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
    reference: {
      type: String,
      refPath: 'referenceModel',
    },
    referenceModel: {
      type: String,
      enum: ['Invoice', 'PurchaseOrder', 'Adjustment', 'Transfer'],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for fast queries
stockHistorySchema.index({ product: 1, createdAt: -1 });
stockHistorySchema.index({ type: 1 });
stockHistorySchema.index({ createdAt: -1 });
stockHistorySchema.index({ reference: 1 });

const StockHistory = mongoose.model('StockHistory', stockHistorySchema);

export default StockHistory;