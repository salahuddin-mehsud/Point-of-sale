import { useState, useEffect, useCallback } from 'react'
import { invoiceService } from '../services/invoice.service.js'
import { handleApiError } from '../utils/helpers.js'

export const useInvoices = (initialParams = {}) => {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [pagination, setPagination] = useState({})
  const [summary, setSummary] = useState({})
  const [params, setParams] = useState(initialParams)

  const fetchInvoices = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await invoiceService.getInvoices(params)
      if (result.success) {
        setInvoices(result.data)
        setPagination(result.pagination || {})
        setSummary(result.summary || {})
      }
    } catch (err) {
      const errorMsg = handleApiError(err)
      setError(errorMsg)
    } finally {
      setLoading(false)
    }
  }, [params])

  useEffect(() => {
    fetchInvoices()
  }, [fetchInvoices])

  const updateParams = (newParams) => {
    setParams(prev => ({ ...prev, ...newParams }))
  }

  const refresh = () => {
    fetchInvoices()
  }

  const createInvoice = async (invoiceData) => {
    try {
      const result = await invoiceService.createInvoice(invoiceData)
      return result
    } catch (err) {
      throw err
    }
  }

  const getInvoice = async (id) => {
    try {
      const result = await invoiceService.getInvoice(id)
      return result
    } catch (err) {
      throw err
    }
  }

  const updatePaymentStatus = async (id, statusData) => {
    try {
      const result = await invoiceService.updatePaymentStatus(id, statusData)
      if (result.success) {
        refresh()
      }
      return result
    } catch (err) {
      throw err
    }
  }

  const cancelInvoice = async (id) => {
    try {
      const result = await invoiceService.cancelInvoice(id)
      if (result.success) {
        refresh()
      }
      return result
    } catch (err) {
      throw err
    }
  }

  const getTodayInvoices = async () => {
    try {
      const result = await invoiceService.getTodayInvoices()
      return result
    } catch (err) {
      throw err
    }
  }

  return {
    invoices,
    loading,
    error,
    pagination,
    summary,
    params,
    updateParams,
    refresh,
    createInvoice,
    getInvoice,
    updatePaymentStatus,
    cancelInvoice,
    getTodayInvoices,
  }
}