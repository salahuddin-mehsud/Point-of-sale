// Categories.jsx - Updated version with View Products feature
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiPlus, FiEdit, FiTrash2, FiFolder, FiGrid, FiEye, FiPackage } from 'react-icons/fi'
import { useCategories } from '../../hooks/useCategories.js'
import { formatDate } from '../../utils/formatters.js'
import { showSuccess } from '../../utils/helpers.js'
import Button from '../../components/common/Button.jsx'
import Loader from '../../components/common/Loader.jsx'
import Table from '../../components/common/Table.jsx'
import Modal from '../../components/common/Modal.jsx'
import CategoryForm from '../../components/categories/CategoryForm.jsx'
import CategoryCard from '../../components/categories/CategoryCard.jsx'
import { productService } from '../../services/product.service.js' 

const Categories = () => {
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showProductsModal, setShowProductsModal] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [categoryProducts, setCategoryProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [viewMode, setViewMode] = useState('grid')
  
  const {
    categories,
    hierarchy,
    loading,
    error,
    createCategory,
    updateCategory,
    deleteCategory,
    refresh,
  } = useCategories()

  // Fetch products for a specific category
  const fetchCategoryProducts = async (categoryId) => {
  if (!categoryId) return
  
  setLoadingProducts(true)
  try {
    const result = await productService.getProductsByCategory(categoryId)
    if (result.success) {
      setCategoryProducts(result.data || [])
    } else {
      setCategoryProducts([])
    }
  } catch (error) {
    console.error('Error fetching category products:', error)
    setCategoryProducts([])
  } finally {
    setLoadingProducts(false)
  }
}

  const handleViewProducts = (category) => {
    setSelectedCategory(category)
    fetchCategoryProducts(category._id)
    setShowProductsModal(true)
  }

  const handleCreate = async (categoryData) => {
    try {
      await createCategory(categoryData)
      setShowCreateModal(false)
      showSuccess('Category created successfully')
    } catch (error) {
      // Error handled by hook
    }
  }

  const handleEdit = async (categoryData) => {
    try {
      await updateCategory(selectedCategory._id, categoryData)
      setShowEditModal(false)
      setSelectedCategory(null)
      showSuccess('Category updated successfully')
    } catch (error) {
      // Error handled by hook
    }
  }

  const handleDelete = async () => {
    if (!selectedCategory) return
    
    try {
      await deleteCategory(selectedCategory._id)
      setShowDeleteModal(false)
      setSelectedCategory(null)
      showSuccess('Category deleted successfully')
    } catch (error) {
      // Error handled by hook
    }
  }

  const columns = [
    {
      key: 'name',
      title: 'Category',
      render: (value, row) => (
        <div className="flex items-center">
          <div className="p-2 bg-blue-100 rounded-lg">
            <FiFolder className="text-blue-600" />
          </div>
          <div className="ml-4">
            <p className="font-medium text-gray-900">{row.name}</p>
            {row.parentCategory && (
              <p className="text-sm text-gray-500">
                Parent: {row.parentCategory.name}
              </p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'description',
      title: 'Description',
      render: (value) => (
        <p className="text-gray-700 truncate max-w-xs">{value || 'No description'}</p>
      ),
    },
    {
      key: 'productCount',
      title: 'Products',
      render: (value, row) => (
        <button
          onClick={() => handleViewProducts(row)}
          className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 hover:bg-blue-200"
        >
          <FiPackage className="mr-1" size={12} />
          {value || 0} products
        </button>
      ),
    },
    {
      key: 'createdAt',
      title: 'Created',
      render: (value) => formatDate(value, 'MMM dd, yyyy'),
    },
    {
      key: 'actions',
      title: 'Actions',
      width: '200px',
      render: (value, row) => (
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleViewProducts(row)}
            title="View Products"
          >
            <FiEye size={16} />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedCategory(row)
              setShowEditModal(true)
            }}
          >
            <FiEdit size={16} />
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              setSelectedCategory(row)
              setShowDeleteModal(true)
            }}
            disabled={row.productCount > 0}
          >
            <FiTrash2 size={16} />
          </Button>
        </div>
      ),
    },
  ]

  if (loading) {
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
          <h1 className="page-title">Categories</h1>
          <p className="text-gray-600">Manage product categories</p>
        </div>
        <div className="flex items-center space-x-3">
          {/* View mode toggle */}
          <div className="flex border border-gray-300 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-2 ${
                viewMode === 'grid'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              <FiGrid size={18} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-2 ${
                viewMode === 'list'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              <FiFolder size={18} />
            </button>
          </div>
          
          <Button
            variant="primary"
            icon={FiPlus}
            onClick={() => setShowCreateModal(true)}
          >
            Add Category
          </Button>
        </div>
      </div>

      {error ? (
        <div className="card p-6">
          <div className="text-center text-red-600">
            {error}
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => (
            <CategoryCard
              key={category._id}
              category={category}
              onEdit={() => {
                setSelectedCategory(category)
                setShowEditModal(true)
              }}
              onDelete={() => {
                setSelectedCategory(category)
                setShowDeleteModal(true)
              }}
              onViewProducts={() => handleViewProducts(category)}
            />
          ))}
        </div>
      ) : (
        /* List View (Table) */
        <div className="card p-0">
          <Table
            columns={columns}
            data={categories}
            emptyMessage="No categories found. Create your first category!"
          />
        </div>
      )}

      {/* Create Category Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Category"
        size="md"
      >
        <CategoryForm
          category={null}
          categories={categories}
          onSubmit={handleCreate}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>

      {/* Edit Category Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false)
          setSelectedCategory(null)
        }}
        title="Edit Category"
        size="md"
      >
        {selectedCategory && (
          <CategoryForm
            category={selectedCategory}
            categories={categories}
            onSubmit={handleEdit}
            onCancel={() => {
              setShowEditModal(false)
              setSelectedCategory(null)
            }}
          />
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false)
          setSelectedCategory(null)
        }}
        title="Delete Category"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Are you sure you want to delete{' '}
            <span className="font-semibold">{selectedCategory?.name}</span>?
          </p>
          
          {selectedCategory?.productCount > 0 && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                This category has {selectedCategory.productCount} products.
                You cannot delete a category with products. Please move or delete the products first.
              </p>
            </div>
          )}

          <div className="flex justify-end space-x-3">
            <Button
              variant="secondary"
              onClick={() => {
                setShowDeleteModal(false)
                setSelectedCategory(null)
              }}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              disabled={selectedCategory?.productCount > 0}
            >
              Delete Category
            </Button>
          </div>
        </div>
      </Modal>

      {/* View Category Products Modal */}
      <Modal
        isOpen={showProductsModal}
        onClose={() => {
          setShowProductsModal(false)
          setSelectedCategory(null)
          setCategoryProducts([])
        }}
        title={`Products in ${selectedCategory?.name || 'Category'}`}
        size="lg"
      >
        <div className="space-y-4">
          {loadingProducts ? (
            <div className="flex justify-center py-8">
              <Loader />
            </div>
          ) : categoryProducts.length === 0 ? (
            <div className="text-center py-8">
              <FiPackage className="mx-auto text-gray-400 mb-3" size={48} />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Products Found</h3>
              <p className="text-gray-600">This category doesn't have any products yet.</p>
              <Link to="/products/add">
                <Button variant="primary" className="mt-4">
                  <FiPlus className="mr-2" />
                  Add Product to This Category
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center mb-4">
                <p className="text-sm text-gray-600">
                  Showing {categoryProducts.length} product{categoryProducts.length !== 1 ? 's' : ''} in this category
                </p>
                <Link to="/products/add">
                  <Button variant="outline" size="sm">
                    <FiPlus className="mr-2" />
                    Add More Products
                  </Button>
                </Link>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Product
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        SKU
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Stock
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Price
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {categoryProducts.map((product) => (
                      <tr key={product._id}>
                        <td className="px-4 py-3">
                          <div className="flex items-center">
                            {product.image?.url ? (
                              <img
                                src={product.image.url}
                                alt={product.name}
                                className="w-10 h-10 rounded-lg object-cover mr-3"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-gray-200 flex items-center justify-center mr-3">
                                <FiPackage className="text-gray-400" />
                              </div>
                            )}
                            <div>
                              <p className="font-medium text-gray-900">{product.name}</p>
                              <p className="text-sm text-gray-500">{product.description?.substring(0, 50)}...</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">{product.sku}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            product.stock <= 0
                              ? 'bg-red-100 text-red-800'
                              : product.stock <= (product.lowStockThreshold || 10)
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {product.stock} units
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                          ${product.price?.toFixed(2) || '0.00'}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <Link to={`/products/edit/${product._id}`}>
                            <Button variant="outline" size="sm">
                              Edit
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </Modal>
    </div>
  )
}

export default Categories