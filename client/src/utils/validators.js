import { z } from 'zod'

// Login schema
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

// Product schema
export const productSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200, 'Name is too long'),
  sku: z.string().min(1, 'SKU is required').max(50, 'SKU is too long'),
  description: z.string().max(1000, 'Description is too long').optional(),
  category: z.string().min(1, 'Category is required'),
  price: z.number().min(0, 'Price must be positive'),
  cost: z.number().min(0, 'Cost must be positive'),
  stock: z.number().min(0, 'Stock cannot be negative'),
  lowStockThreshold: z.number().min(0, 'Threshold must be positive').default(10),
  unit: z.string().default('piece'),
  barcode: z.string().optional(),
})

// Category schema
export const categorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name is too long'),
  description: z.string().max(500, 'Description is too long').optional(),
  parentCategory: z.string().optional().nullable(),
})

// Invoice schema
export const invoiceSchema = z.object({
  customer: z.object({
    name: z.string().min(1, 'Customer name is required'),
    email: z.string().email('Invalid email').optional().or(z.literal('')),
    phone: z.string().optional(),
    address: z.string().optional(),
  }),
  items: z.array(
    z.object({
      product: z.string().min(1, 'Product is required'),
      quantity: z.number().min(1, 'Quantity must be at least 1'),
      price: z.number().min(0, 'Price must be positive'),
      discount: z.number().min(0, 'Discount cannot be negative').default(0),
    })
  ).min(1, 'At least one item is required'),
  paymentMethod: z.string().default('cash'),
  paymentStatus: z.string().default('pending'),
  tax: z.number().min(0, 'Tax cannot be negative').default(0),
  discount: z.number().min(0, 'Discount cannot be negative').default(0),
  notes: z.string().optional(),
})

// Stock update schema
export const stockUpdateSchema = z.object({
  change: z.number().min(0.01, 'Change is required'),
  type: z.enum(['in', 'out', 'adjustment']),
  reason: z.string().min(1, 'Reason is required'),
  notes: z.string().optional(),
})

// Image upload validation
export const validateImage = (file) => {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
  const maxSize = 5 * 1024 * 1024 // 5MB

  if (!validTypes.includes(file.type)) {
    return 'Only JPEG, PNG, GIF, and WebP images are allowed'
  }

  if (file.size > maxSize) {
    return 'Image size must be less than 5MB'
  }

  return null
}