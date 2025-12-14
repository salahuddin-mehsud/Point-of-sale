import React, { createContext, useState, useContext, useEffect } from 'react'
import { calculateCartTotals } from '../utils/helpers.js'

const CartContext = createContext({})

export const useCart = () => useContext(CartContext)

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([])
  const [customer, setCustomer] = useState({
    name: 'Walk-in Customer',
    email: '',
    phone: '',
    address: '',
  })
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [notes, setNotes] = useState('')

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart')
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart))
      } catch {
        setCartItems([])
      }
    }
  }, [])

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems))
  }, [cartItems])

  const addToCart = (product, quantity = 1) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find(item => item._id === product._id)
      
      if (existingItem) {
        return prevItems.map(item =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }
      
      return [
        ...prevItems,
        {
          ...product,
          quantity,
          discount: 0,
        }
      ]
    })
  }

  const updateCartItem = (productId, updates) => {
    setCartItems((prevItems) =>
      prevItems.map(item =>
        item._id === productId ? { ...item, ...updates } : item
      )
    )
  }

  const removeFromCart = (productId) => {
    setCartItems((prevItems) =>
      prevItems.filter(item => item._id !== productId)
    )
  }

  const clearCart = () => {
    setCartItems([])
    setCustomer({
      name: 'Walk-in Customer',
      email: '',
      phone: '',
      address: '',
    })
    setPaymentMethod('cash')
    setNotes('')
  }

  const getCartTotals = () => {
    return calculateCartTotals(cartItems)
  }

  const getCartCount = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0)
  }

  const value = {
    cartItems,
    customer,
    paymentMethod,
    notes,
    setCustomer,
    setPaymentMethod,
    setNotes,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    getCartTotals,
    getCartCount,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}