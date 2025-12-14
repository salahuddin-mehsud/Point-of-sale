import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  FiPackage,
  FiShoppingCart,
  FiDollarSign,
  FiTrendingUp,
  FiAlertTriangle,
} from 'react-icons/fi'
import { dashboardService } from '../../services/dashboard.service.js'
import { formatCurrency } from '../../utils/formatters.js'
import { handleApiError } from '../../utils/helpers.js'
import Loader from '../../components/common/Loader.jsx'
import StatsCard from '../../components/dashboard/StatsCard.jsx'
import SalesChart from '../../components/dashboard/SalesChart.jsx'
import RecentActivity from '../../components/dashboard/RecentActivity.jsx'

const Dashboard = () => {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({})
  const [recentInvoices, setRecentInvoices] = useState([])
  const [topProducts, setTopProducts] = useState([])

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const result = await dashboardService.getDashboardStats()
      
      if (result.success) {
        setStats(result.data.summary)
        setRecentInvoices(result.data.recentInvoices || [])
        setTopProducts(result.data.topProducts || [])
      }
    } catch (error) {
      handleApiError(error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader size="lg" />
      </div>
    )
  }

  const statCards = [
    {
      title: 'Today Sales',
      value: formatCurrency(stats.todaySales?.total || 0),
      change: '+12.5%',
      icon: FiDollarSign,
      color: 'bg-blue-500',
      link: '/invoices',
    },
    {
      title: 'Total Products',
      value: stats.totalProducts || 0,
      change: '+5',
      icon: FiPackage,
      color: 'bg-green-500',
      link: '/products',
    },
    {
      title: 'Low Stock Items',
      value: stats.lowStockProducts || 0,
      change: 'Needs Attention',
      icon: FiAlertTriangle,
      color: 'bg-yellow-500',
      link: '/products?filter=low-stock',
    },
    {
      title: 'Monthly Sales',
      value: formatCurrency(stats.monthlySales?.total || 0),
      change: '+18.2%',
      icon: FiTrendingUp,
      color: 'bg-purple-500',
      link: '/reports',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's what's happening with your store today.</p>
        </div>
        <Link to="/pos">
          <button className="btn btn-primary flex items-center">
            <FiShoppingCart className="mr-2" />
            New Sale
          </button>
        </Link>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <StatsCard key={index} {...stat} />
        ))}
      </div>

      {/* Charts and tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales chart */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Sales Overview</h3>
            <select className="text-sm border-gray-300 rounded-lg">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 90 days</option>
            </select>
          </div>
          <SalesChart />
        </div>

        {/* Recent activity */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
            <Link to="/invoices" className="text-sm text-blue-600 hover:text-blue-800">
              View All
            </Link>
          </div>
          <RecentActivity invoices={recentInvoices} />
        </div>
      </div>

      {/* Top products */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Top Selling Products</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="table-header">Product</th>
                <th className="table-header">SKU</th>
                <th className="table-header">Quantity Sold</th>
                <th className="table-header">Revenue</th>
                <th className="table-header">Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {topProducts.map((product, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="table-cell">
                    <div className="flex items-center">
                      {product.image && (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-10 h-10 rounded-lg object-cover mr-3"
                        />
                      )}
                      <div>
                        <p className="font-medium text-gray-900">{product.productName}</p>
                        <p className="text-sm text-gray-500">{product.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell text-gray-900">{product.sku}</td>
                  <td className="table-cell">
                    <span className="font-medium text-gray-900">{product.totalSold}</span>
                  </td>
                  <td className="table-cell font-medium text-gray-900">
                    {formatCurrency(product.totalRevenue || 0)}
                  </td>
                  <td className="table-cell">
                    <span className={`badge ${product.stock <= 10 ? 'badge-warning' : 'badge-success'}`}>
                      {product.stock} in stock
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Dashboard