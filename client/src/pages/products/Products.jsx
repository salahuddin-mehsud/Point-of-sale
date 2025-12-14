import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiPlus, FiEdit, FiTrash2, FiEye } from 'react-icons/fi'
import { useProducts } from '../../hooks/useProducts.js'
import { formatCurrency, getStockStatus } from '../../utils/formatters.js'
import { showSuccess } from '../../utils/helpers.js'
import Button from '../../components/common/Button.jsx'
import Loader from '../../components/common/Loader.jsx'
import Table from '../../components/common/Table.jsx'
import SearchBar from '../../components/common/SearchBar.jsx'
import Modal from '../../components/common/Modal.jsx'
import { productService } from '../../services/product.service.js'

const Products = () => {
  const [search, setSearch] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [categoryFilter, setCategoryFilter] = useState('')
  
  const {
    products,
    loading,
    pagination,
    updateParams,
    deleteProduct,
    refresh,
  } = useProducts({
    page: 1,
    limit: 10,
    search: '',
  })

  const handleSearch = (value) => {
    setSearch(value)
    updateParams({ search: value, page: 1 })
  }

  const handlePageChange = (page) => {
    updateParams({ page })
  }

  const handleDeleteClick = (product) => {
    setSelectedProduct(product)
    setShowDeleteModal(true)
  }

  const handleDeleteConfirm = async () => {
    if (selectedProduct) {
      try {
        await deleteProduct(selectedProduct._id)
        showSuccess('Product deleted successfully')
        setShowDeleteModal(false)
        setSelectedProduct(null)
      } catch (error) {
        // Error handled by hook
      }
    }
  }

  const columns = [
    {
      key: 'image',
      title: 'Image',
      width: '80px',
      render: (value, row) => (
        <div className="flex items-center justify-center">
          {row.image?.url ? (
            <img
              src={row.image.url}
              alt={row.name}
              className="w-10 h-10 rounded-lg object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-gray-200 flex items-center justify-center">
              <span className="text-gray-500 text-xs">No image</span>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'name',
      title: 'Product',
      render: (value, row) => (
        <div>
          <p className="font-medium text-gray-900">{row.name}</p>
          <p className="text-sm text-gray-500">{row.sku}</p>
        </div>
      ),
    },
    {
      key: 'category',
      title: 'Category',
      render: (value, row) => (
        <span className="text-gray-700">{row.category?.name || 'Uncategorized'}</span>
      ),
    },
    {
      key: 'price',
      title: 'Price',
      render: (value) => (
        <span className="font-medium text-gray-900">{formatCurrency(value)}</span>
      ),
    },
    {
      key: 'stock',
      title: 'Stock',
      render: (value, row) => {
        const status = getStockStatus(value, row.lowStockThreshold)
        return (
          <div>
            <span className={`badge ${status.class}`}>
              {value} units
            </span>
            <p className="text-xs text-gray-500 mt-1">{status.text}</p>
          </div>
        )
      },
    },
    {
      key: 'actions',
      title: 'Actions',
      width: '150px',
      render: (value, row) => (
        <div className="flex space-x-2">
          <Link to={`/products/edit/${row._id}`}>
            <Button variant="outline" size="sm">
              <FiEdit size={16} />
            </Button>
          </Link>
          <Link to={`/products/view/${row._id}`}>
            <Button variant="outline" size="sm">
              <FiEye size={16} />
            </Button>
          </Link>
          <Button
            variant="danger"
            size="sm"
            onClick={() => handleDeleteClick(row)}
          >
            <FiTrash2 size={16} />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="text-gray-600">Manage your products inventory</p>
        </div>
        <Link to="/products/add">
          <Button variant="primary" icon={FiPlus}>
            Add Product
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="card p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Products
            </label>
            <SearchBar
              placeholder="Search by name, SKU..."
              onSearch={handleSearch}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value)
                updateParams({ category: e.target.value, page: 1 })
              }}
              className="w-full"
            >
              <option value="">All Categories</option>
              <option value="electronics">Electronics</option>
              <option value="clothing">Clothing</option>
              <option value="food">Food</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Stock Status
            </label>
            <select
              onChange={(e) => updateParams({ inStock: e.target.value, page: 1 })}
              className="w-full"
            >
              <option value="">All</option>
              <option value="true">In Stock</option>
              <option value="false">Out of Stock</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products table */}
      <div className="card p-0">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader size="lg" />
          </div>
        ) : (
          <Table
            columns={columns}
            data={products}
            pagination={pagination}
            onPageChange={handlePageChange}
            emptyMessage="No products found. Add your first product!"
          />
        )}
      </div>

      {/* Delete confirmation modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Product"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Are you sure you want to delete <span className="font-semibold">{selectedProduct?.name}</span>?
            This action cannot be undone.
          </p>
          
          {selectedProduct?.stock > 0 && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                Warning: This product has {selectedProduct.stock} units in stock.
                Deleting it will remove all stock information.
              </p>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => setShowDeleteModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteConfirm}
            >
              Delete Product
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default Products