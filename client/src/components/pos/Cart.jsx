import { useCart } from '../../contexts/CartContext.jsx'
import { formatCurrency } from '../../utils/formatters.js'
import { FiPlus, FiMinus, FiTrash2 } from 'react-icons/fi'

const Cart = () => {
  const { cartItems, updateCartItem, removeFromCart } = useCart()

  const handleQuantityChange = (itemId, change) => {
    const item = cartItems.find(item => item._id === itemId)
    if (!item) return

    const newQuantity = item.quantity + change
    if (newQuantity < 1) {
      removeFromCart(itemId)
    } else if (newQuantity <= item.stock) {
      updateCartItem(itemId, { quantity: newQuantity })
    }
  }

  const handleDiscountChange = (itemId, discount) => {
    updateCartItem(itemId, { discount: Math.max(0, discount) })
  }

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 mb-4">Your cart is empty</p>
        <p className="text-sm text-gray-400">Add products from the left side</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {cartItems.map((item) => {
        const itemTotal = (item.price * item.quantity) - (item.discount || 0)
        
        return (
          <div
            key={item._id}
            className="bg-white rounded-lg border border-gray-200 p-4"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{item.name}</h4>
                <p className="text-sm text-gray-500">{item.sku}</p>
              </div>
              <button
                onClick={() => removeFromCart(item._id)}
                className="text-red-600 hover:text-red-800"
              >
                <FiTrash2 size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-3">
              <div>
                <label className="text-xs text-gray-500">Price</label>
                <p className="font-medium">{formatCurrency(item.price)}</p>
              </div>
              <div>
                <label className="text-xs text-gray-500">Total</label>
                <p className="font-bold">{formatCurrency(itemTotal)}</p>
              </div>
            </div>

            {/* Quantity controls */}
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs text-gray-500">Quantity</label>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleQuantityChange(item._id, -1)}
                  className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  <FiMinus size={14} />
                </button>
                <span className="w-10 text-center font-medium">{item.quantity}</span>
                <button
                  onClick={() => handleQuantityChange(item._id, 1)}
                  disabled={item.quantity >= item.stock}
                  className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                >
                  <FiPlus size={14} />
                </button>
              </div>
            </div>

            {/* Discount input */}
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Discount</label>
              <div className="flex items-center space-x-2">
                <span className="text-gray-500">$</span>
                <input
                  type="number"
                  min="0"
                  max={item.price * item.quantity}
                  step="0.01"
                  value={item.discount || 0}
                  onChange={(e) => handleDiscountChange(item._id, parseFloat(e.target.value) || 0)}
                  className="flex-1 py-1 px-2 border border-gray-300 rounded text-sm"
                />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default Cart