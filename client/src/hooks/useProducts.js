import { useState, useEffect, useCallback } from 'react'
import { productService } from '../services/product.service.js'
import { handleApiError } from '../utils/helpers.js'

export const useProducts = (initialParams = {}) => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [pagination, setPagination] = useState({})
  const [params, setParams] = useState(initialParams)

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await productService.getProducts(params)
      if (result.success) {
        setProducts(result.data)
        setPagination(result.pagination || {})
      }
    } catch (err) {
      const errorMsg = handleApiError(err)
      setError(errorMsg)
    } finally {
      setLoading(false)
    }
  }, [params])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  const updateParams = (newParams) => {
    setParams(prev => ({ ...prev, ...newParams }))
  }

  const refresh = () => {
    fetchProducts()
  }

  const createProduct = async (productData) => {
    try {
      const result = await productService.createProduct(productData)
      if (result.success) {
        refresh()
      }
      return result
    } catch (err) {
      throw err
    }
  }

  const updateProduct = async (id, productData) => {
    try {
      const result = await productService.updateProduct(id, productData)
      if (result.success) {
        refresh()
      }
      return result
    } catch (err) {
      throw err
    }
  }

  const deleteProduct = async (id) => {
    try {
      const result = await productService.deleteProduct(id)
      if (result.success) {
        refresh()
      }
      return result
    } catch (err) {
      throw err
    }
  }

  return {
    products,
    loading,
    error,
    pagination,
    params,
    updateParams,
    refresh,
    createProduct,
    updateProduct,
    deleteProduct,
    setProducts,
  }
}