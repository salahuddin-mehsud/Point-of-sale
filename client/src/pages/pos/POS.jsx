import { useState, useEffect } from 'react'
import { useCart } from '../../contexts/CartContext.jsx'
import { useProducts } from '../../hooks/useProducts.js'
import { formatCurrency } from '../../utils/formatters.js'
import { showSuccess } from '../../utils/helpers.js'
import { PAYMENT_METHODS } from '../../utils/constants.js'
import { invoiceService } from '../../services/invoice.service.js'
import ProductGrid from '../../components/pos/ProductGrid.jsx'
import Cart from '../../components/pos/Cart.jsx'
import Button from '../../components/common/Button.jsx'
import Loader from '../../components/common/Loader.jsx'
import { FiSearch, FiPrinter, FiSave } from 'react-icons/fi'

const POS = () => {
  const { cartItems, customer, paymentMethod, notes, setCustomer, setPaymentMethod, setNotes, clearCart, getCartTotals } = useCart()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [processing, setProcessing] = useState(false)
  const [categories, setCategories] = useState([])
  
  const { products, loading, updateParams } = useProducts({
    page: 1,
    limit: 20,
    inStock: 'true',
  })

  useEffect(() => {
    // Fetch categories for filter
    const uniqueCategories = [...new Set(products.map(p => p.category?.name).filter(Boolean))]
    setCategories(uniqueCategories)
  }, [products])

  const handleSearch = (value) => {
    setSearchTerm(value)
    updateParams({ search: value, page: 1 })
  }

  const handleCategorySelect = (category) => {
    setSelectedCategory(category)
    updateParams({ category: category, page: 1 })
  }

  const handleCheckout = async () => {
  if (cartItems.length === 0) {
    alert('Cart is empty')
    return
  }

  setProcessing(true)

  try {
    const invoiceData = {
      customer,
      items: cartItems.map(item => ({
        product: item._id,
        quantity: item.quantity,
        price: item.price,
        discount: item.discount || 0,
      })),
      paymentMethod,
      paymentStatus: paymentMethod === 'cash' ? 'paid' : 'pending',
      notes,
    }

    console.log('Sending invoice data:', invoiceData);
    
    const result = await invoiceService.createInvoice(invoiceData)
    
    if (result.success) {
      const invoice = result.data;
      console.log('Invoice created:', invoice);
      
      showSuccess('Invoice created successfully!')
      
      // Save the invoice data for receipt printing
      localStorage.setItem('lastInvoice', JSON.stringify(invoice));
      
      clearCart()
      
      // Open receipt in new window for printing
      printReceipt(invoice);
    } else {
      alert('Failed to create invoice: ' + (result.message || 'Unknown error'));
    }
  } catch (error) {
    console.error('Invoice creation error:', error);
    alert('Error creating invoice: ' + error.message)
  } finally {
    setProcessing(false)
  }
}

const printReceipt = (invoice) => {
  // Create receipt HTML
  const receiptHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Receipt - ${invoice.invoiceNumber}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@400;500;700&display=swap');
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Roboto Mono', monospace;
          font-size: 12px;
          line-height: 1.4;
          color: #000;
          padding: 10mm;
          max-width: 80mm;
          margin: 0 auto;
        }
        
        .receipt {
          width: 100%;
        }
        
        .header {
          text-align: center;
          margin-bottom: 10px;
          padding-bottom: 10px;
          border-bottom: 1px dashed #000;
        }
        
        .store-name {
          font-size: 16px;
          font-weight: bold;
          text-transform: uppercase;
          margin-bottom: 3px;
        }
        
        .store-address {
          font-size: 10px;
          margin-bottom: 3px;
        }
        
        .store-contact {
          font-size: 10px;
          margin-bottom: 5px;
        }
        
        .invoice-info {
          margin-bottom: 10px;
          padding-bottom: 10px;
          border-bottom: 1px dashed #000;
        }
        
        .info-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 3px;
        }
        
        .info-label {
          font-weight: bold;
        }
        
        .customer-info {
          margin-bottom: 10px;
          padding-bottom: 10px;
          border-bottom: 1px dashed #000;
        }
        
        .items-table {
          width: 100%;
          margin-bottom: 10px;
          border-collapse: collapse;
        }
        
        .items-table th {
          text-align: left;
          padding: 5px 0;
          border-bottom: 1px solid #000;
          font-weight: bold;
        }
        
        .items-table td {
          padding: 3px 0;
          border-bottom: 1px dashed #ddd;
        }
        
        .items-table .name {
          width: 50%;
        }
        
        .items-table .qty {
          width: 15%;
          text-align: center;
        }
        
        .items-table .price {
          width: 35%;
          text-align: right;
        }
        
        .totals {
          margin-top: 10px;
          padding-top: 10px;
          border-top: 1px dashed #000;
        }
        
        .total-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 5px;
        }
        
        .grand-total {
          font-weight: bold;
          font-size: 14px;
          border-top: 2px solid #000;
          padding-top: 5px;
          margin-top: 5px;
        }
        
        .footer {
          text-align: center;
          margin-top: 20px;
          padding-top: 10px;
          border-top: 1px dashed #000;
          font-size: 10px;
        }
        
        .thank-you {
          text-align: center;
          margin: 15px 0;
          font-weight: bold;
        }
        
        .barcode {
          text-align: center;
          margin: 10px 0;
        }
        
        /* Print styles */
        @media print {
          body {
            padding: 0;
            margin: 0;
          }
          
          @page {
            margin: 0;
            size: 80mm auto;
          }
          
          .no-print {
            display: none !important;
          }
        }
      </style>
    </head>
    <body>
      <div class="receipt">
        <div class="header">
          <div class="store-name">YOUR STORE NAME</div>
          <div class="store-address">123 Main Street, City, Country</div>
          <div class="store-contact">Phone: (123) 456-7890 | Email: store@example.com</div>
          <div class="store-contact">GSTIN: 12ABCDE1234F1Z5</div>
        </div>
        
        <div class="invoice-info">
          <div class="info-row">
            <span class="info-label">INVOICE #:</span>
            <span>${invoice.invoiceNumber}</span>
          </div>
          <div class="info-row">
            <span class="info-label">DATE:</span>
            <span>${new Date(invoice.createdAt).toLocaleString()}</span>
          </div>
          <div class="info-row">
            <span class="info-label">CASHIER:</span>
            <span>${invoice.createdBy?.name || 'System'}</span>
          </div>
        </div>
        
        <div class="customer-info">
          <div class="info-row">
            <span class="info-label">CUSTOMER:</span>
            <span>${invoice.customer.name}</span>
          </div>
          ${invoice.customer.phone ? `
            <div class="info-row">
              <span class="info-label">PHONE:</span>
              <span>${invoice.customer.phone}</span>
            </div>
          ` : ''}
          ${invoice.customer.email ? `
            <div class="info-row">
              <span class="info-label">EMAIL:</span>
              <span>${invoice.customer.email}</span>
            </div>
          ` : ''}
        </div>
        
        <table class="items-table">
          <thead>
            <tr>
              <th class="name">ITEM</th>
              <th class="qty">QTY</th>
              <th class="price">AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            ${invoice.items.map(item => `
              <tr>
                <td class="name">${item.product?.name || 'Product'}</td>
                <td class="qty">${item.quantity}</td>
                <td class="price">$${(item.total).toFixed(2)}</td>
              </tr>
              ${item.discount > 0 ? `
                <tr>
                  <td colspan="2" style="font-size: 10px; padding-left: 10px;">Discount</td>
                  <td class="price">-$${item.discount.toFixed(2)}</td>
                </tr>
              ` : ''}
            `).join('')}
          </tbody>
        </table>
        
        <div class="totals">
          <div class="total-row">
            <span>Subtotal:</span>
            <span>$${invoice.subtotal.toFixed(2)}</span>
          </div>
          <div class="total-row">
            <span>Tax:</span>
            <span>$${invoice.tax.toFixed(2)}</span>
          </div>
          <div class="total-row">
            <span>Discount:</span>
            <span>-$${invoice.discount.toFixed(2)}</span>
          </div>
          <div class="total-row grand-total">
            <span>TOTAL:</span>
            <span>$${invoice.total.toFixed(2)}</span>
          </div>
        </div>
        
        <div class="payment-info">
          <div class="info-row">
            <span class="info-label">PAYMENT METHOD:</span>
            <span>${invoice.paymentMethod.toUpperCase()}</span>
          </div>
          <div class="info-row">
            <span class="info-label">PAYMENT STATUS:</span>
            <span>${invoice.paymentStatus.toUpperCase()}</span>
          </div>
        </div>
        
        ${invoice.notes ? `
          <div class="notes" style="margin-top: 10px; padding-top: 10px; border-top: 1px dashed #ddd;">
            <div><strong>Notes:</strong> ${invoice.notes}</div>
          </div>
        ` : ''}
        
        <div class="barcode">
          <div>${invoice.invoiceNumber}</div>
        </div>
        
        <div class="thank-you">THANK YOU FOR YOUR BUSINESS!</div>
        
        <div class="footer">
          <div>Returns accepted within 7 days with receipt</div>
          <div>For inquiries, please contact store</div>
          <div style="margin-top: 10px;">*** END OF RECEIPT ***</div>
        </div>
        
        <div class="no-print" style="text-align: center; margin-top: 20px;">
          <button onclick="window.print()" style="padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer;">
            Print Receipt
          </button>
          <button onclick="window.close()" style="padding: 10px 20px; background: #6c757d; color: white; border: none; border-radius: 5px; cursor: pointer; margin-left: 10px;">
            Close Window
          </button>
        </div>
      </div>
    </body>
    </html>
  `;
  
  // Open receipt in new window
  const receiptWindow = window.open('', '_blank', 'width=400,height=600');
  receiptWindow.document.write(receiptHTML);
  receiptWindow.document.close();
  
  // Auto-print after a short delay
  setTimeout(() => {
    receiptWindow.focus();
    receiptWindow.print();
  }, 500);
}

  const handleSaveAsDraft = () => {
    // Save current cart as draft
    const draft = {
      cartItems,
      customer,
      paymentMethod,
      notes,
      timestamp: new Date().toISOString(),
    }
    localStorage.setItem('pos_draft', JSON.stringify(draft))
    showSuccess('Saved as draft')
  }

  const handleLoadDraft = () => {
    const draft = localStorage.getItem('pos_draft')
    if (draft) {
      const parsed = JSON.parse(draft)
      // Load draft logic here
      showSuccess('Draft loaded')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader size="lg" />
      </div>
    )
  }

  const totals = getCartTotals()

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Point of Sale</h1>
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              icon={FiSave}
              onClick={handleSaveAsDraft}
            >
              Save Draft
            </Button>
            <Button
              variant="outline"
              onClick={handleLoadDraft}
            >
              Load Draft
            </Button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left side - Products */}
        <div className="flex-1 overflow-y-auto p-4 border-r border-gray-200">
          {/* Search and filters */}
          <div className="mb-6 space-y-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="text-gray-400" size={20} />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search products..."
                className="pl-10 w-full"
              />
            </div>

            {/* Category filters */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleCategorySelect('')}
                className={`px-3 py-1.5 rounded-full text-sm ${
                  selectedCategory === ''
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                All
              </button>
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => handleCategorySelect(category)}
                  className={`px-3 py-1.5 rounded-full text-sm ${
                    selectedCategory === category
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Product grid */}
          <ProductGrid products={products} />
        </div>

        {/* Right side - Cart */}
        <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Cart</h2>
            <p className="text-sm text-gray-500">{cartItems.length} items</p>
          </div>

          {/* Cart items */}
          <div className="flex-1 overflow-y-auto p-4">
            <Cart />
          </div>

          {/* Cart summary */}
          <div className="border-t border-gray-200 p-4 space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">{formatCurrency(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tax:</span>
                <span className="font-medium">{formatCurrency(totals.tax)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Discount:</span>
                <span className="font-medium text-green-600">
                  -{formatCurrency(totals.discount)}
                </span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t">
                <span>Total:</span>
                <span>{formatCurrency(totals.total)}</span>
              </div>
            </div>

            {/* Customer info */}
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer Name
                </label>
                <input
                  type="text"
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  placeholder="Enter customer name"
                  className="w-full"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full"
                  >
                    {PAYMENT_METHODS.map((method) => (
                      <option key={method.value} value={method.value}>
                        {method.label}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                    placeholder="Enter phone"
                    className="w-full"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows="2"
                  placeholder="Add notes..."
                  className="w-full"
                />
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-2">
              <Button
                variant="primary"
                size="lg"
                loading={processing}
                onClick={handleCheckout}
                className="w-full"
                disabled={cartItems.length === 0}
              >
                {processing ? 'Processing...' : 'Complete Sale'}
              </Button>
              
              <Button
                variant="outline"
                icon={FiPrinter}
                onClick={() => window.print()}
                className="w-full"
                disabled={cartItems.length === 0}
              >
                Print Receipt
              </Button>
              
              <Button
                variant="danger"
                onClick={clearCart}
                className="w-full"
                disabled={cartItems.length === 0}
              >
                Clear Cart
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default POS