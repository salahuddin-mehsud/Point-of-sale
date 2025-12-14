import { Link } from 'react-router-dom'
import { FiEye, FiPrinter } from 'react-icons/fi'
import { formatCurrency, formatDate } from '../../utils/formatters.js'
import Button from '../common/Button.jsx'

const InvoiceList = ({ invoices }) => {
  if (invoices.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No invoices found</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {invoices.map((invoice) => (
        <div
          key={invoice._id}
          className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-4">
                <div>
                  <h3 className="font-semibold text-gray-900">
                    #{invoice.invoiceNumber}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {formatDate(invoice.createdAt, 'MMM dd, yyyy hh:mm a')}
                  </p>
                </div>
                
                <div>
                  <p className="font-medium text-gray-900">
                    {invoice.customer.name}
                  </p>
                  {invoice.customer.email && (
                    <p className="text-sm text-gray-500">{invoice.customer.email}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-6">
              <div className="text-right">
                <p className="font-bold text-lg text-gray-900">
                  {formatCurrency(invoice.total)}
                </p>
                <div className="flex items-center space-x-2 mt-1">
                  <span className={`badge ${
                    invoice.paymentStatus === 'paid' ? 'badge-success' :
                    invoice.paymentStatus === 'pending' ? 'badge-warning' :
                    'badge-danger'
                  }`}>
                    {invoice.paymentStatus}
                  </span>
                  <span className={`badge ${
                    invoice.status === 'completed' ? 'badge-success' :
                    invoice.status === 'cancelled' ? 'badge-danger' :
                    'badge-warning'
                  }`}>
                    {invoice.status}
                  </span>
                </div>
              </div>

              <div className="flex space-x-2">
                <Link to={`/invoices/${invoice._id}`}>
                  <Button variant="outline" size="sm">
                    <FiEye size={16} />
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.print()}
                >
                  <FiPrinter size={16} />
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between text-sm text-gray-500">
              <span>{invoice.items.length} items</span>
              <span>Created by: {invoice.createdBy?.name || 'System'}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default InvoiceList