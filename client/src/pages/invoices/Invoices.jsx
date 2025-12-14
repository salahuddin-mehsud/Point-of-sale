import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiFileText, FiEye, FiDollarSign, FiPrinter, FiFilter } from 'react-icons/fi'
import { useInvoices } from '../../hooks/useInvoices.js'
import { formatCurrency, formatDate } from '../../utils/formatters.js'
import { PAYMENT_STATUS, INVOICE_STATUS } from '../../utils/constants.js'
import Button from '../../components/common/Button.jsx'
import Loader from '../../components/common/Loader.jsx'
import Table from '../../components/common/Table.jsx'
import SearchBar from '../../components/common/SearchBar.jsx'

const Invoices = () => {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('')
  const [dateRange, setDateRange] = useState({ start: '', end: '' })
  const [showFilters, setShowFilters] = useState(false)
  
  const {
    invoices,
    loading,
    pagination,
    summary,
    updateParams,
  } = useInvoices({
    page: 1,
    limit: 10,
    search: '',
  })

  const handleSearch = (value) => {
    setSearch(value)
    updateParams({ search: value, page: 1 })
  }

  const handleFilter = () => {
    const filters = {}
    if (statusFilter) filters.status = statusFilter
    if (paymentStatusFilter) filters.paymentStatus = paymentStatusFilter
    if (dateRange.start) filters.startDate = dateRange.start
    if (dateRange.end) filters.endDate = dateRange.end
    
    updateParams({ ...filters, page: 1 })
  }

  const handleResetFilters = () => {
    setStatusFilter('')
    setPaymentStatusFilter('')
    setDateRange({ start: '', end: '' })
    updateParams({
      status: '',
      paymentStatus: '',
      startDate: '',
      endDate: '',
      page: 1,
    })
  }

  const handlePageChange = (page) => {
    updateParams({ page })
  }

  const columns = [
    {
      key: 'invoiceNumber',
      title: 'Invoice #',
      render: (value, row) => (
        <div>
          <p className="font-medium text-gray-900">{value}</p>
          <p className="text-sm text-gray-500">
            {formatDate(row.createdAt, 'MMM dd, yyyy')}
          </p>
        </div>
      ),
    },
    {
      key: 'customer',
      title: 'Customer',
      render: (value) => (
        <div>
          <p className="font-medium text-gray-900">{value.name}</p>
          {value.email && (
            <p className="text-sm text-gray-500">{value.email}</p>
          )}
        </div>
      ),
    },
    {
      key: 'items',
      title: 'Items',
      render: (value) => (
        <span className="text-gray-700">{value.length} items</span>
      ),
    },
    {
      key: 'total',
      title: 'Total',
      render: (value) => (
        <span className="font-bold text-gray-900">{formatCurrency(value)}</span>
      ),
    },
    {
      key: 'paymentStatus',
      title: 'Payment',
      render: (value) => {
        const statusConfig = {
          pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
          paid: { color: 'bg-green-100 text-green-800', label: 'Paid' },
          partially_paid: { color: 'bg-blue-100 text-blue-800', label: 'Partially Paid' },
          refunded: { color: 'bg-red-100 text-red-800', label: 'Refunded' },
        }
        const config = statusConfig[value] || statusConfig.pending
        return (
          <span className={`badge ${config.color}`}>
            {config.label}
          </span>
        )
      },
    },
    {
      key: 'status',
      title: 'Status',
      render: (value) => {
        const statusConfig = {
          draft: { color: 'bg-gray-100 text-gray-800', label: 'Draft' },
          completed: { color: 'bg-green-100 text-green-800', label: 'Completed' },
          cancelled: { color: 'bg-red-100 text-red-800', label: 'Cancelled' },
        }
        const config = statusConfig[value] || statusConfig.draft
        return (
          <span className={`badge ${config.color}`}>
            {config.label}
          </span>
        )
      },
    },
    {
      key: 'actions',
      title: 'Actions',
      width: '150px',
      render: (value, row) => (
        <div className="flex space-x-2">
          <Link to={`/invoices/${row._id}`}>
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
      ),
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Invoices</h1>
          <p className="text-gray-600">Manage sales invoices</p>
        </div>
        <Link to="/pos">
          <Button variant="primary" icon={FiFileText}>
            Create Invoice
          </Button>
        </Link>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <FiDollarSign className="text-blue-600" size={24} />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-500">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(summary.totalAmount || 0)}
              </p>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <FiFileText className="text-green-600" size={24} />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-500">Total Invoices</p>
              <p className="text-2xl font-bold text-gray-900">
                {summary.totalInvoices || 0}
              </p>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <FiFileText className="text-yellow-600" size={24} />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-500">Average Invoice</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(summary.averageInvoice || 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
          <Button
            variant="outline"
            size="sm"
            icon={FiFilter}
            onClick={() => setShowFilters(!showFilters)}
          >
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Invoices
            </label>
            <SearchBar
              placeholder="Search by invoice #, customer..."
              onSearch={handleSearch}
              className="w-full"
            />
          </div>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full"
              >
                <option value="">All Status</option>
                <option value="draft">Draft</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Status
              </label>
              <select
                value={paymentStatusFilter}
                onChange={(e) => setPaymentStatusFilter(e.target.value)}
                className="w-full"
              >
                <option value="">All Payment Status</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="partially_paid">Partially Paid</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date Range
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                  className="w-full"
                />
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        )}

        {showFilters && (
          <div className="flex justify-end space-x-3 mt-4 pt-4 border-t">
            <Button variant="secondary" onClick={handleResetFilters}>
              Reset Filters
            </Button>
            <Button variant="primary" onClick={handleFilter}>
              Apply Filters
            </Button>
          </div>
        )}
      </div>

      {/* Invoices table */}
      <div className="card p-0">
        <Table
          columns={columns}
          data={invoices}
          pagination={pagination}
          onPageChange={handlePageChange}
          emptyMessage="No invoices found. Create your first invoice!"
        />
      </div>
    </div>
  )
}

export default Invoices