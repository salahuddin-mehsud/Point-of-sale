import ProductCard from './ProductCard.jsx'
import { FiPackage } from 'react-icons/fi'

const ProductList = ({ products, onAddToCart, onView }) => {
  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <FiPackage className="mx-auto text-gray-400 mb-4" size={48} />
        <p className="text-gray-500">No products found</p>
        <p className="text-sm text-gray-400 mt-2">Add products to get started</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {products.map((product) => (
        <ProductCard
          key={product._id}
          product={product}
          onAddToCart={onAddToCart}
          onView={onView}
        />
      ))}
    </div>
  )
}

export default ProductList