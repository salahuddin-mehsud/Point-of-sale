import api from './api.js'

export const dashboardService = {
  // Get dashboard stats
  getDashboardStats: async () => {
    const response = await api.get('/dashboard/stats')
    return response.data
  },

  // Get sales report
  getSalesReport: async (params = {}) => {
    const response = await api.get('/dashboard/sales-report', { params })
    return response.data
  },

  // Get inventory overview
  getInventoryOverview: async () => {
    const response = await api.get('/dashboard/inventory-overview')
    return response.data
  },
}