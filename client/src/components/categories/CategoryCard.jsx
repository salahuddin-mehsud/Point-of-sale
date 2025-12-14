// CategoryCard.jsx - Updated
import { FiFolder, FiPackage, FiEdit2, FiTrash2, FiEye } from 'react-icons/fi'

const CategoryCard = ({ category, onEdit, onDelete, onViewProducts }) => {
  const hasProducts = category.productCount > 0

  return (
    <div className="card p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex items-center">
          <div className="p-3 bg-blue-100 rounded-lg">
            <FiFolder className="text-blue-600" size={24} />
          </div>
          <div className="ml-4">
            <h3 className="font-semibold text-gray-900">{category.name}</h3>
            {category.parentCategory && (
              <p className="text-sm text-gray-500">
                Parent: {category.parentCategory.name}
              </p>
            )}
          </div>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={onEdit}
            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
            title="Edit category"
          >
            <FiEdit2 size={18} />
          </button>
          <button
            onClick={onDelete}
            disabled={hasProducts}
            className={`p-2 rounded-lg ${
              hasProducts
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-500 hover:text-red-600 hover:bg-red-50'
            }`}
            title={hasProducts ? "Cannot delete category with products" : "Delete category"}
          >
            <FiTrash2 size={18} />
          </button>
        </div>
      </div>
      
      {category.description && (
        <p className="mt-4 text-gray-600 text-sm line-clamp-2">
          {category.description}
        </p>
      )}
      
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={onViewProducts}
            className="flex items-center text-sm text-blue-600 hover:text-blue-800"
          >
            <FiPackage className="mr-2" size={16} />
            <span>{category.productCount || 0} products</span>
            <FiEye className="ml-2" size={14} />
          </button>
          
          <div className="text-xs text-gray-400">
            Created {new Date(category.createdAt).toLocaleDateString()}
          </div>
        </div>
        
        {hasProducts && (
          <button
            onClick={onViewProducts}
            className="w-full mt-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm hover:bg-blue-100 transition-colors"
          >
            View All Products
          </button>
        )}
      </div>
    </div>
  )
}

export default CategoryCard