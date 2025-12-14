export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'
export const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME

// Product units
export const PRODUCT_UNITS = [
  { value: 'piece', label: 'Piece' },
  { value: 'kg', label: 'Kilogram' },
  { value: 'gram', label: 'Gram' },
  { value: 'liter', label: 'Liter' },
  { value: 'ml', label: 'Milliliter' },
  { value: 'pack', label: 'Pack' },
  { value: 'box', label: 'Box' },
]

// Payment methods
export const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash' },
  { value: 'card', label: 'Card' },
  { value: 'upi', label: 'UPI' },
  { value: 'credit', label: 'Credit' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
]

// Payment status
export const PAYMENT_STATUS = {
  pending: 'Pending',
  paid: 'Paid',
  partially_paid: 'Partially Paid',
  refunded: 'Refunded',
}

// Invoice status
export const INVOICE_STATUS = {
  draft: 'Draft',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

// User roles
export const USER_ROLES = {
  admin: 'Admin',
  manager: 'Manager',
  staff: 'Staff',
}

// Stock change types
export const STOCK_CHANGE_TYPES = [
  { value: 'in', label: 'Stock In' },
  { value: 'out', label: 'Stock Out' },
  { value: 'adjustment', label: 'Adjustment' },
  { value: 'transfer', label: 'Transfer' },
  { value: 'damage', label: 'Damage' },
  { value: 'return', label: 'Return' },
]

// Chart colors
export const CHART_COLORS = [
  '#3B82F6', // Blue
  '#10B981', // Green
  '#F59E0B', // Yellow
  '#EF4444', // Red
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#84CC16', // Lime
]