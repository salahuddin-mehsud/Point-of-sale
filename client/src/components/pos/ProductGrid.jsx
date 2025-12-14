import { useState } from 'react'
import { useCart } from '../../contexts/CartContext.jsx'
import { formatCurrency, getStockStatus } from '../../utils/formatters.js'
import { showSuccess } from '../../utils/helpers.js'
import { FiShoppingCart, FiEye } from 'react-icons/fi'

const ProductGrid = ({ products }) => {
  const { addToCart } = useCart()
  const [viewProduct, setViewProduct] = useState(null)

  const handleAddToCart = (product) => {
    addToCart(product, 1)
    showSuccess(`${product.name} added to cart`)
  }

  const handleQuickView = (product) => {
    setViewProduct(product)
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No products found. Try a different search.</p>
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {products.map((product) => {
          const status = getStockStatus(product.stock, product.lowStockThreshold)
          
          return (
            <div
              key={product._id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* Product image */}
              <div className="aspect-square bg-gray-100 relative overflow-hidden">
                {product.image?.url ? (
                  <img
                    src={product.image.url}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <span className="text-sm">No image</span>
                  </div>
                )}
                
                {/* Stock badge */}
                <div className="absolute top-2 right-2">
                  <span className={`badge ${status.class}`}>
                    {status.text}
                  </span>
                </div>
              </div>

              {/* Product info */}
              <div className="p-4">
                <h3 className="font-medium text-gray-900 truncate">
                  {product.name}
                </h3>
                <p className="text-sm text-gray-500 truncate">{product.sku}</p>
                
                <div className="mt-2 flex items-center justify-between">
                  <span className="font-bold text-gray-900">
                    {formatCurrency(product.price)}
                  </span>
                  <span className="text-sm text-gray-500">
                    Stock: {product.stock}
                  </span>
                </div>

                {/* Actions */}
                <div className="mt-4 flex space-x-2">
                  <button
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock === 0}
                    className="flex-1 btn btn-primary flex items-center justify-center py-2 text-sm"
                  >
                    <FiShoppingCart className="mr-1" size={16} />
                    Add
                  </button>
                  <button
                    onClick={() => handleQuickView(product)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    <FiEye size={16} />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Quick View Modal */}
      {viewProduct && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            {/* Overlay */}
            <div
              className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
              onClick={() => setViewProduct(null)}
            ></div>

            {/* Modal */}
            <div className="inline-block w-full max-w-md overflow-hidden text-left align-bottom transition-all transform bg-white rounded-lg shadow-xl sm:my-8 sm:align-middle">
              {/* Product details */}
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {viewProduct.name}
                  </h3>
                  <button
                    onClick={() => setViewProduct(null)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <img
                      src={viewProduct.image?.url || 'https://via.placeholder.com/400x300'}
                      alt={viewProduct.name}
                      className="w-full h-48 object-cover rounded-lg"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">SKU</p>
                      <p className="font-medium">{viewProduct.sku}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Category</p>
                      <p className="font-medium">{viewProduct.category?.name || 'Uncategorized'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Price</p>
                      <p className="font-bold text-lg">{formatCurrency(viewProduct.price)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Stock</p>
                      <p className={`font-medium ${
                        viewProduct.stock === 0 ? 'text-red-600' :
                        viewProduct.stock <= 10 ? 'text-yellow-600' :
                        'text-green-600'
                      }`}>
                        {viewProduct.stock} units
                      </p>
                    </div>
                  </div>

                  {viewProduct.description && (
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Description</p>
                      <p className="text-sm">{viewProduct.description}</p>
                    </div>
                  )}

                  <div className="pt-4">
                    <button
                      onClick={() => {
                        handleAddToCart(viewProduct)
                        setViewProduct(null)
                      }}
                      disabled={viewProduct.stock === 0}
                      className="w-full btn btn-primary py-3"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default ProductGrid