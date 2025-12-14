import api from './api.js'

export const stockService = {
  // Update stock
  updateStock: async (productId, stockData) => {
    const response = await api.put(`/stock/${productId}`, stockData)
    return response.data
  },

  // Bulk update stock
  bulkUpdateStock: async (updates) => {
    const response = await api.post('/stock/bulk', { updates })
    return response.data
  },

  // Get stock history
  getStockHistory: async (productId, params = {}) => {
    const response = await api.get(`/stock/history/${productId}`, { params })
    return response.data
  },

  // Get low stock alert
  getLowStockAlert: async () => {
    const response = await api.get('/stock/low-stock-alert')
    return response.data
  },

  // Get stock summary
  getStockSummary: async () => {
    const response = await api.get('/stock/summary')
    return response.data
  },
}