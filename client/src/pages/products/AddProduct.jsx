import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { productSchema } from '../../utils/validators.js'
import { useCategories } from '../../hooks/useCategories.js'
import { productService } from '../../services/product.service.js'
import { PRODUCT_UNITS } from '../../utils/constants.js'
import { showSuccess, handleApiError } from '../../utils/helpers.js'
import Button from '../../components/common/Button.jsx'
import Loader from '../../components/common/Loader.jsx'
import ImageUploader from '../../components/upload/ImageUploader.jsx'
import { FiArrowLeft } from 'react-icons/fi'

const AddProduct = () => {
  const [loading, setLoading] = useState(false)
  const [image, setImage] = useState('')
  const navigate = useNavigate()
  const { categories, loading: categoriesLoading } = useCategories()

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      price: 0,
      cost: 0,
      stock: 0,
      lowStockThreshold: 10,
      unit: 'piece',
    },
  })

  const price = watch('price')
  const cost = watch('cost')
  const profitMargin = cost > 0 ? ((price - cost) / cost) * 100 : 0

  const onSubmit = async (data) => {
    setLoading(true)
    
    try {
      const productData = {
        ...data,
        image: {
          url: image,
          publicId: '',
        },
      }

      const result = await productService.createProduct(productData)
      
      if (result.success) {
        showSuccess('Product added successfully!')
        navigate('/products')
      }
    } catch (error) {
      handleApiError(error, 'Failed to add product')
    } finally {
      setLoading(false)
    }
  }

  const generateSKU = () => {
    const timestamp = Date.now().toString().slice(-6)
    const random = Math.random().toString(36).substring(2, 6).toUpperCase()
    const sku = `PROD-${timestamp}-${random}`
    setValue('sku', sku)
  }

  if (categoriesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="page-header">
        <div>
          <button
            onClick={() => navigate('/products')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-2"
          >
            <FiArrowLeft className="mr-2" />
            Back to Products
          </button>
          <h1 className="page-title">Add New Product</h1>
          <p className="text-gray-600">Add a new product to your inventory</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column - Basic info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-group">
                  <label>Product Name *</label>
                  <input
                    {...register('name')}
                    placeholder="Enter product name"
                    className={errors.name ? 'border-red-500' : ''}
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                  )}
                </div>

                <div className="form-group">
                  <div className="flex justify-between items-center">
                    <label>SKU *</label>
                    <button
                      type="button"
                      onClick={generateSKU}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      Generate SKU
                    </button>
                  </div>
                  <input
                    {...register('sku')}
                    placeholder="Enter SKU"
                    className={errors.sku ? 'border-red-500' : ''}
                  />
                  {errors.sku && (
                    <p className="mt-1 text-sm text-red-600">{errors.sku.message}</p>
                  )}
                </div>

                <div className="form-group">
                  <label>Category *</label>
                  <select
                    {...register('category')}
                    className={errors.category ? 'border-red-500' : ''}
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  {errors.category && (
                    <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
                  )}
                </div>

                <div className="form-group">
                  <label>Unit</label>
                  <select {...register('unit')}>
                    {PRODUCT_UNITS.map((unit) => (
                      <option key={unit.value} value={unit.value}>
                        {unit.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    {...register('price', { valueAsNumber: true })}
                    className={errors.price ? 'border-red-500' : ''}
                  />
                  {errors.price && (
                    <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
                  )}
                </div>

                <div className="form-group">
                  <label>Cost ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    {...register('cost', { valueAsNumber: true })}
                    className={errors.cost ? 'border-red-500' : ''}
                  />
                  {errors.cost && (
                    <p className="mt-1 text-sm text-red-600">{errors.cost.message}</p>
                  )}
                </div>

                <div className="form-group">
                  <label>Initial Stock *</label>
                  <input
                    type="number"
                    min="0"
                    {...register('stock', { valueAsNumber: true })}
                    className={errors.stock ? 'border-red-500' : ''}
                  />
                  {errors.stock && (
                    <p className="mt-1 text-sm text-red-600">{errors.stock.message}</p>
                  )}
                </div>

                <div className="form-group">
                  <label>Low Stock Threshold</label>
                  <input
                    type="number"
                    min="0"
                    {...register('lowStockThreshold', { valueAsNumber: true })}
                  />
                </div>
              </div>

              <div className="form-group mt-4">
                <label>Description</label>
                <textarea
                  {...register('description')}
                  rows="4"
                  placeholder="Enter product description"
                  className={errors.description ? 'border-red-500' : ''}
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Right column - Image & Pricing */}
          <div className="space-y-6">
            {/* Image upload */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Product Image</h3>
              <ImageUploader
                value={image}
                onChange={setImage}
                multiple={false}
              />
            </div>

            {/* Pricing summary */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Pricing Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Price:</span>
                  <span className="font-medium">${price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Cost:</span>
                  <span className="font-medium">${cost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Profit:</span>
                  <span className="font-medium text-green-600">
                    ${(price - cost).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Margin:</span>
                  <span className={`font-medium ${profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {profitMargin.toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
              <div className="space-y-3">
                <Button
                  type="submit"
                  variant="primary"
                  loading={loading}
                  className="w-full"
                >
                  Save Product
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/products')}
                  className="w-full"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}

export default AddProduct