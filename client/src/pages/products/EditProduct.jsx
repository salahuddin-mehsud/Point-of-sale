import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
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

const EditProduct = () => {
  const { id } = useParams()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [product, setProduct] = useState(null)
  const [image, setImage] = useState('')
  const navigate = useNavigate()
  const { categories, loading: categoriesLoading } = useCategories()

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm({
    resolver: zodResolver(productSchema),
  })

  const price = watch('price')
  const cost = watch('cost')
  const profitMargin = cost > 0 ? ((price - cost) / cost) * 100 : 0

  useEffect(() => {
    fetchProduct()
  }, [id])

  const fetchProduct = async () => {
    try {
      setLoading(true)
      const result = await productService.getProduct(id)
      if (result.success) {
        setProduct(result.data)
        setImage(result.data.image?.url || '')
        
        // Reset form with product data
        reset({
          name: result.data.name,
          sku: result.data.sku,
          description: result.data.description,
          category: result.data.category?._id,
          price: result.data.price,
          cost: result.data.cost,
          stock: result.data.stock,
          lowStockThreshold: result.data.lowStockThreshold || 10,
          unit: result.data.unit || 'piece',
          barcode: result.data.barcode || '',
        })
      }
    } catch (error) {
      handleApiError(error, 'Failed to load product')
      navigate('/products')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data) => {
    setSaving(true)
    
    try {
      const productData = {
        ...data,
        image: {
          url: image,
          publicId: product?.image?.publicId || '',
        },
      }

      const result = await productService.updateProduct(id, productData)
      
      if (result.success) {
        showSuccess('Product updated successfully!')
        navigate('/products')
      }
    } catch (error) {
      handleApiError(error, 'Failed to update product')
    } finally {
      setSaving(false)
    }
  }

  if (loading || categoriesLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader size="lg" />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Product not found</h2>
        <Button onClick={() => navigate('/products')}>
          Back to Products
        </Button>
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
          <h1 className="page-title">Edit Product</h1>
          <p className="text-gray-600">Update product information</p>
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
                  <label>SKU *</label>
                  <input
                    {...register('sku')}
                    placeholder="Enter SKU"
                    className={errors.sku ? 'border-red-500' : ''}
                    readOnly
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
                  <label>Current Stock *</label>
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

                <div className="form-group">
                  <label>Barcode</label>
                  <input
                    {...register('barcode')}
                    placeholder="Enter barcode"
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
                  <span className="font-medium">${price?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Cost:</span>
                  <span className="font-medium">${cost?.toFixed(2) || '0.00'}</span>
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

            {/* Stock info */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Stock Information</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Current Stock:</span>
                  <span className="font-medium">{product.stock} units</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Last Updated:</span>
                  <span className="text-sm text-gray-500">
                    {new Date(product.updatedAt).toLocaleDateString()}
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
                  loading={saving}
                  className="w-full"
                >
                  Update Product
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/products')}
                  className="w-full"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => navigate('/products')}
                  className="w-full"
                >
                  Delete Product
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}

export default EditProduct