import { useState, useEffect, useCallback } from 'react'
import { categoryService } from '../services/category.service.js'
import { handleApiError } from '../utils/helpers.js'

export const useCategories = () => {
  const [categories, setCategories] = useState([])
  const [hierarchy, setHierarchy] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchCategories = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      const [categoriesResult, hierarchyResult] = await Promise.all([
        categoryService.getCategories(),
        categoryService.getCategoryHierarchy(),
      ])
      
      if (categoriesResult.success) {
        setCategories(categoriesResult.data)
      }
      
      if (hierarchyResult.success) {
        setHierarchy(hierarchyResult.data)
      }
    } catch (err) {
      const errorMsg = handleApiError(err)
      setError(errorMsg)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const refresh = () => {
    fetchCategories()
  }

  const createCategory = async (categoryData) => {
    try {
      const result = await categoryService.createCategory(categoryData)
      if (result.success) {
        refresh()
      }
      return result
    } catch (err) {
      throw err
    }
  }

  const updateCategory = async (id, categoryData) => {
    try {
      const result = await categoryService.updateCategory(id, categoryData)
      if (result.success) {
        refresh()
      }
      return result
    } catch (err) {
      throw err
    }
  }

  const deleteCategory = async (id) => {
    try {
      const result = await categoryService.deleteCategory(id)
      if (result.success) {
        refresh()
      }
      return result
    } catch (err) {
      throw err
    }
  }

  return {
    categories,
    hierarchy,
    loading,
    error,
    refresh,
    createCategory,
    updateCategory,
    deleteCategory,
  }
}