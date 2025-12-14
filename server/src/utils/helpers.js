// Generate random alphanumeric string
export const generateRandomString = (length = 8) => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};

// Format currency
export const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
};

// Format date
export const formatDate = (date, format = 'medium') => {
  const options = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  };

  if (format === 'short') {
    options.month = 'numeric';
    options.day = 'numeric';
    options.year = 'numeric';
  }

  if (format === 'date-only') {
    delete options.hour;
    delete options.minute;
  }

  return new Intl.DateTimeFormat('en-US', options).format(new Date(date));
};

// Calculate pagination
export const getPagination = (page, size) => {
  const limit = size ? +size : 10;
  const offset = page ? (page - 1) * limit : 0;
  return { limit, offset };
};

// Calculate total pages
export const getPagingData = (data, page, limit) => {
  const { count: totalItems, rows: items } = data;
  const currentPage = page ? +page : 1;
  const totalPages = Math.ceil(totalItems / limit);
  return { totalItems, items, totalPages, currentPage };
};

// Generate SKU
export const generateSKU = (categoryCode = 'PROD', length = 6) => {
  const timestamp = Date.now().toString().slice(-4);
  const random = generateRandomString(length);
  return `${categoryCode}-${timestamp}-${random}`;
};

// Calculate age/duration
export const calculateDuration = (startDate, endDate = new Date()) => {
  const diff = new Date(endDate) - new Date(startDate);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
};

// Calculate cart totals - FIXED TYPO
export const calculateCartTotals = (items) => {
  const subtotal = items.reduce((sum, item) => {
    const itemTotal = item.price * item.quantity;
    const itemDiscount = item.discount || 0;
    return sum + itemTotal - itemDiscount;
  }, 0);

  const tax = 0; // You can add tax calculation logic
  const discount = 0; // You can add discount logic
  const total = subtotal + tax - discount; // Fixed typo: subttotal -> subtotal

  return {
    subtotal,
    tax,
    discount,
    total,
  };
};