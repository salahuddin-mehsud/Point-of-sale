import api from './api.js'

export const invoiceService = {
  // Create invoice
  createInvoice: async (invoiceData) => {
    const response = await api.post('/invoices', invoiceData)
    return response.data
  },

  // Get all invoices
  getInvoices: async (params = {}) => {
    const response = await api.get('/invoices', { params })
    return response.data
  },

  // Get single invoice
  getInvoice: async (id) => {
    const response = await api.get(`/invoices/${id}`)
    return response.data
  },

  // Get today's invoices
  getTodayInvoices: async () => {
    const response = await api.get('/invoices/today')
    return response.data
  },

  // Update payment status
  updatePaymentStatus: async (id, statusData) => {
    const response = await api.put(`/invoices/${id}/payment`, statusData)
    return response.data
  },

  // Cancel invoice
  cancelInvoice: async (id) => {
    const response = await api.put(`/invoices/${id}/cancel`)
    return response.data
  },

  // Generate PDF
  generatePDF: async (id) => {
    const response = await api.get(`/invoices/${id}/pdf`, {
      responseType: 'blob',
    })
    return response.data
  },
}