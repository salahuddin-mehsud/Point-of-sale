import { format, formatDistanceToNow, parseISO } from 'date-fns'

// Format currency
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

// Format date
export const formatDate = (date, formatStr = 'PPpp') => {
  if (!date) return 'N/A'
  try {
    return format(new Date(date), formatStr)
  } catch {
    return 'Invalid Date'
  }
}

// Format relative time
export const formatRelativeTime = (date) => {
  if (!date) return 'N/A'
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true })
  } catch {
    return 'Invalid Date'
  }
}

// Format phone number
export const formatPhoneNumber = (phone) => {
  if (!phone) return 'N/A'
  const cleaned = phone.replace(/\D/g, '')
  const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/)
  if (match) {
    return `(${match[1]}) ${match[2]}-${match[3]}`
  }
  return phone
}

// Truncate text
export const truncateText = (text, maxLength = 50) => {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

// Get stock status badge
export const getStockStatus = (stock, threshold) => {
  if (stock === 0) return { text: 'Out of Stock', class: 'badge-danger' }
  if (stock <= threshold) return { text: 'Low Stock', class: 'badge-warning' }
  return { text: 'In Stock', class: 'badge-success' }
}

// Calculate profit margin
export const calculateProfitMargin = (price, cost) => {
  if (!cost || cost === 0) return 0
  return ((price - cost) / cost) * 100
}

// Format profit margin
export const formatProfitMargin = (margin) => {
  return `${margin.toFixed(2)}%`
}