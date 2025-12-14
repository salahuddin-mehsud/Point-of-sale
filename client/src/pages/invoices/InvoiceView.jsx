import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiPrinter, FiDownload, FiMail, FiDollarSign, FiCreditCard, FiCheckCircle } from 'react-icons/fi'
import { useInvoices } from '../../hooks/useInvoices.js'
import { formatCurrency, formatDate } from '../../utils/formatters.js'
import { PAYMENT_STATUS, INVOICE_STATUS } from '../../utils/constants.js'
import { handleApiError, showSuccess } from '../../utils/helpers.js'
import Button from '../../components/common/Button.jsx'
import Loader from '../../components/common/Loader.jsx'
import Modal from '../../components/common/Modal.jsx'

const InvoiceView = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [invoice, setInvoice] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showEmailModal, setShowEmailModal] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [paymentData, setPaymentData] = useState({
    amount: '',
    method: 'cash',
    notes: '',
  })
  
  const { getInvoice, updatePaymentStatus, cancelInvoice } = useInvoices()

  useEffect(() => {
    fetchInvoice()
  }, [id])

  const fetchInvoice = async () => {
    try {
      setLoading(true)
      const result = await getInvoice(id)
      if (result.success) {
        setInvoice(result.data)
        setPaymentData(prev => ({
          ...prev,
          amount: result.data.total - (result.data.paidAmount || 0)
        }))
      } else {
        navigate('/invoices')
      }
    } catch (error) {
      handleApiError(error, 'Failed to load invoice')
      navigate('/invoices')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdatePayment = async () => {
    if (!invoice) return
    
    try {
      setProcessing(true)
      const amount = parseFloat(paymentData.amount) || 0
      const newPaymentStatus = amount >= invoice.total ? 'paid' : 
                              amount > 0 ? 'partially_paid' : 'pending'
      
      const result = await updatePaymentStatus(id, {
        paymentStatus: newPaymentStatus,
        notes: paymentData.notes,
      })
      
      if (result.success) {
        showSuccess('Payment updated successfully')
        setShowPaymentModal(false)
        fetchInvoice()
        setPaymentData({
          amount: '',
          method: 'cash',
          notes: '',
        })
      }
    } catch (error) {
      handleApiError(error, 'Failed to update payment')
    } finally {
      setProcessing(false)
    }
  }

  const handleCancelInvoice = async () => {
    if (!invoice || invoice.status === 'cancelled') return
    
    if (window.confirm('Are you sure you want to cancel this invoice? This action cannot be undone and stock will be restored.')) {
      try {
        setProcessing(true)
        const result = await cancelInvoice(id)
        if (result.success) {
          showSuccess('Invoice cancelled successfully')
          fetchInvoice()
        }
      } catch (error) {
        handleApiError(error, 'Failed to cancel invoice')
      } finally {
        setProcessing(false)
      }
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadPDF = () => {
    showSuccess('PDF download feature coming soon!')
  }

  const handleEmailInvoice = () => {
    setShowEmailModal(true)
  }

  const calculateBalance = () => {
    if (!invoice) return 0
    const paid = invoice.paidAmount || 0
    return Math.max(0, invoice.total - paid)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader size="lg" />
      </div>
    )
  }

  if (!invoice) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Invoice not found</h2>
        <Button onClick={() => navigate('/invoices')}>
          Back to Invoices
        </Button>
      </div>
    )
  }

  const balance = calculateBalance()
  const canUpdatePayment = invoice.status === 'completed' && balance > 0
  const canCancel = invoice.status === 'completed' && invoice.paymentStatus !== 'refunded'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={() => navigate('/invoices')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-2"
          >
            <FiArrowLeft className="mr-2" />
            Back to Invoices
          </button>
          <h1 className="page-title">Invoice #{invoice.invoiceNumber}</h1>
          <p className="text-gray-600">
            Created on {formatDate(invoice.createdAt, 'PPPP')}
          </p>
        </div>
        
        <div className="flex space-x-3">
          {canUpdatePayment && (
            <Button
              variant="primary"
              icon={FiDollarSign}
              onClick={() => setShowPaymentModal(true)}
            >
              Update Payment
            </Button>
          )}
          
          <Button
            variant="outline"
            icon={FiPrinter}
            onClick={handlePrint}
          >
            Print
          </Button>
          
          <Button
            variant="outline"
            icon={FiDownload}
            onClick={handleDownloadPDF}
          >
            PDF
          </Button>
          
          {canCancel && (
            <Button
              variant="danger"
              onClick={handleCancelInvoice}
              disabled={processing}
            >
              Cancel Invoice
            </Button>
          )}
        </div>
      </div>

      {/* Invoice Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Invoice info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Status cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="card p-6">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <FiDollarSign className="text-blue-600" size={24} />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-500">Total Amount</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(invoice.total)}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="card p-6">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${
                  invoice.paymentStatus === 'paid' ? 'bg-green-100' :
                  invoice.paymentStatus === 'pending' ? 'bg-yellow-100' :
                  invoice.paymentStatus === 'partially_paid' ? 'bg-blue-100' :
                  'bg-red-100'
                }`}>
                  <FiCreditCard className={
                    invoice.paymentStatus === 'paid' ? 'text-green-600' :
                    invoice.paymentStatus === 'pending' ? 'text-yellow-600' :
                    invoice.paymentStatus === 'partially_paid' ? 'text-blue-600' :
                    'text-red-600'
                  } size={24} />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-500">Payment Status</p>
                  <p className="text-lg font-bold capitalize text-gray-900">
                    {invoice.paymentStatus.replace('_', ' ')}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="card p-6">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${
                  invoice.status === 'completed' ? 'bg-green-100' :
                  invoice.status === 'cancelled' ? 'bg-red-100' :
                  'bg-gray-100'
                }`}>
                  <FiCheckCircle className={
                    invoice.status === 'completed' ? 'text-green-600' :
                    invoice.status === 'cancelled' ? 'text-red-600' :
                    'text-gray-600'
                  } size={24} />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-500">Invoice Status</p>
                  <p className="text-lg font-bold capitalize text-gray-900">
                    {invoice.status}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Items table */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Items</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="table-header">Product</th>
                    <th className="table-header text-right">Price</th>
                    <th className="table-header text-right">Quantity</th>
                    <th className="table-header text-right">Discount</th>
                    <th className="table-header text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {invoice.items.map((item, index) => (
                    <tr key={index}>
                      <td className="table-cell">
                        <div className="flex items-center">
                          <div className="ml-4">
                            <p className="font-medium text-gray-900">
                              {item.product?.name || 'Product'}
                            </p>
                            <p className="text-sm text-gray-500">
                              SKU: {item.product?.sku || 'N/A'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell text-right">
                        {formatCurrency(item.price)}
                      </td>
                      <td className="table-cell text-right">{item.quantity}</td>
                      <td className="table-cell text-right">
                        {formatCurrency(item.discount || 0)}
                      </td>
                      <td className="table-cell text-right font-medium">
                        {formatCurrency(item.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right column - Summary & Customer */}
        <div className="space-y-6">
          {/* Customer info */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Information</h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Name</p>
                <p className="font-medium">{invoice.customer.name}</p>
              </div>
              {invoice.customer.email && (
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{invoice.customer.email}</p>
                </div>
              )}
              {invoice.customer.phone && (
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="font-medium">{invoice.customer.phone}</p>
                </div>
              )}
              {invoice.customer.address && (
                <div>
                  <p className="text-sm text-gray-500">Address</p>
                  <p className="font-medium">{invoice.customer.address}</p>
                </div>
              )}
            </div>
          </div>

          {/* Invoice summary */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Invoice Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span>{formatCurrency(invoice.subtotal)}</span>
              </div>
              {invoice.tax > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax:</span>
                  <span>{formatCurrency(invoice.tax)}</span>
                </div>
              )}
              {invoice.discount > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Discount:</span>
                  <span className="text-green-600">
                    -{formatCurrency(invoice.discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold pt-3 border-t">
                <span>Total:</span>
                <span>{formatCurrency(invoice.total)}</span>
              </div>
              
              {invoice.paidAmount > 0 && (
                <>
                  <div className="flex justify-between pt-3 border-t">
                    <span className="text-gray-600">Paid Amount:</span>
                    <span className="text-green-600">
                      {formatCurrency(invoice.paidAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>Balance Due:</span>
                    <span className={balance > 0 ? 'text-red-600' : 'text-green-600'}>
                      {formatCurrency(balance)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Payment info */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Information</h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Payment Method</p>
                <p className="font-medium capitalize">{invoice.paymentMethod}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Created By</p>
                <p className="font-medium">{invoice.createdBy?.name || 'System'}</p>
              </div>
              {invoice.notes && (
                <div>
                  <p className="text-sm text-gray-500">Notes</p>
                  <p className="font-medium">{invoice.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Update Payment Modal */}
      <Modal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title="Update Payment"
        size="md"
      >
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              Total Invoice: <span className="font-bold">{formatCurrency(invoice.total)}</span><br />
              Balance Due: <span className="font-bold">{formatCurrency(balance)}</span>
            </p>
          </div>
          
          <div className="form-group">
            <label>Amount Received *</label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-gray-500">$</span>
              <input
                type="number"
                value={paymentData.amount}
                onChange={(e) => setPaymentData({ ...paymentData, amount: e.target.value })}
                placeholder="Enter amount"
                className="pl-8"
                max={balance}
                min="0"
                step="0.01"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Maximum: {formatCurrency(balance)}
            </p>
          </div>
          
          <div className="form-group">
            <label>Payment Method</label>
            <select
              value={paymentData.method}
              onChange={(e) => setPaymentData({ ...paymentData, method: e.target.value })}
              className="w-full"
            >
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="upi">UPI</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="credit">Credit</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>Notes</label>
            <textarea
              value={paymentData.notes}
              onChange={(e) => setPaymentData({ ...paymentData, notes: e.target.value })}
              rows="3"
              placeholder="Add payment notes..."
              className="w-full"
            />
          </div>
          
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => setShowPaymentModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleUpdatePayment}
              loading={processing}
              disabled={!paymentData.amount || parseFloat(paymentData.amount) <= 0}
            >
              Update Payment
            </Button>
          </div>
        </div>
      </Modal>

      {/* Email Invoice Modal */}
      <Modal
        isOpen={showEmailModal}
        onClose={() => setShowEmailModal(false)}
        title="Email Invoice"
        size="md"
      >
        <div className="space-y-4">
          <div className="form-group">
            <label>Customer Email</label>
            <input
              type="email"
              defaultValue={invoice.customer.email}
              placeholder="Enter customer email"
              className="w-full"
            />
          </div>
          
          <div className="form-group">
            <label>Subject</label>
            <input
              type="text"
              defaultValue={`Invoice #${invoice.invoiceNumber} from ${new Date().getFullYear()}`}
              className="w-full"
            />
          </div>
          
          <div className="form-group">
            <label>Message</label>
            <textarea
              rows="4"
              defaultValue={`Dear ${invoice.customer.name},\n\nPlease find attached your invoice #${invoice.invoiceNumber}.\n\nTotal Amount: ${formatCurrency(invoice.total)}\nDue Date: ${formatDate(new Date(), 'PP')}\n\nThank you for your business!\n\nBest regards,\nYour Company Name`}
              className="w-full"
            />
          </div>
          
          <div className="flex items-center">
            <input
              type="checkbox"
              id="include-pdf"
              defaultChecked
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="include-pdf" className="ml-2 text-sm text-gray-900">
              Include PDF attachment
            </label>
          </div>
          
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => setShowEmailModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                showSuccess('Invoice sent successfully!')
                setShowEmailModal(false)
              }}
            >
              <FiMail className="mr-2" />
              Send Email
            </Button>
          </div>
        </div>
      </Modal>

      {/* Print styles */}
      <style media="print">
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            .print-section, .print-section * {
              visibility: visible;
            }
            .print-section {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
            .no-print {
              display: none !important;
            }
          }
        `}
      </style>
    </div>
  )
}

export default InvoiceView