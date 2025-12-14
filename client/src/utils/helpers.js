// utils/helpers.js - Fixed handleApiError
import toast from 'react-hot-toast'

// Handle API errors - FIXED VERSION
export const handleApiError = (error, defaultMessage = 'Something went wrong') => {
  console.error('API Error:', error);
  
  let message = defaultMessage;
  
  // Extract error message from different error formats
  if (error.response?.data?.error) {
    // If error is an object with message property
    if (typeof error.response.data.error === 'object') {
      message = error.response.data.error.message || defaultMessage;
    } else {
      message = error.response.data.error;
    }
  } else if (error.response?.data?.message) {
    message = error.response.data.message;
  } else if (error.message) {
    message = error.message;
  }
  
  // Ensure message is a string
  if (typeof message !== 'string') {
    message = String(message);
  }
  
  toast.error(message, {
    duration: 4000,
  });
  
  return message;
}

// Success toast
export const showSuccess = (message) => {
  toast.success(message, {
    duration: 3000,
  });
}

// Generate unique ID
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Debounce function
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Local storage helpers
export const storage = {
  get: (key) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  },
  
  set: (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
  },
  
  remove: (key) => {
    localStorage.removeItem(key);
  },
  
  clear: () => {
    localStorage.clear();
  },
};

// Calculate cart totals
export const calculateCartTotals = (items) => {
  const subtotal = items.reduce((sum, item) => {
    const itemTotal = item.price * item.quantity;
    const itemDiscount = item.discount || 0;
    return sum + itemTotal - itemDiscount;
  }, 0);

  const tax = 0; // You can add tax calculation logic
  const discount = 0; // You can add discount logic
  const total = subtotal + tax - discount;

  return {
    subtotal,
    tax,
    discount,
    total,
  };
};

// Format file size
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};