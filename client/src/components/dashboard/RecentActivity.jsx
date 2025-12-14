import { FiShoppingCart, FiPackage, FiUser, FiDollarSign } from 'react-icons/fi'
import { formatRelativeTime, formatCurrency } from '../../utils/formatters.js'

const RecentActivity = ({ invoices = [] }) => {
  const activities = invoices.map(invoice => ({
    id: invoice._id,
    type: 'sale',
    icon: FiShoppingCart,
    title: `Invoice #${invoice.invoiceNumber}`,
    description: `Sale to ${invoice.customer.name}`,
    amount: invoice.total,
    time: invoice.createdAt,
  }))

  // If no invoices, show placeholder activities
  if (activities.length === 0) {
    const placeholderActivities = [
      {
        id: 1,
        type: 'sale',
        icon: FiShoppingCart,
        title: 'Invoice #INV-20231201-0001',
        description: 'Sale to John Doe',
        amount: 125.50,
        time: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: 2,
        type: 'stock',
        icon: FiPackage,
        title: 'Stock Update',
        description: 'Added 50 units of iPhone 13',
        amount: null,
        time: new Date(Date.now() - 7200000).toISOString(),
      },
      {
        id: 3,
        type: 'customer',
        icon: FiUser,
        title: 'New Customer',
        description: 'Jane Smith registered',
        amount: null,
        time: new Date(Date.now() - 10800000).toISOString(),
      },
    ]
    activities.push(...placeholderActivities)
  }

  const getIconColor = (type) => {
    switch (type) {
      case 'sale': return 'bg-green-100 text-green-600'
      case 'stock': return 'bg-blue-100 text-blue-600'
      case 'customer': return 'bg-purple-100 text-purple-600'
      default: return 'bg-gray-100 text-gray-600'
    }
  }

  return (
    <div className="space-y-4">
      {activities.slice(0, 5).map((activity) => {
        const Icon = activity.icon
        return (
          <div
            key={activity.id}
            className="flex items-center p-3 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <div className={`p-2 rounded-lg ${getIconColor(activity.type)}`}>
              <Icon size={18} />
            </div>
            
            <div className="ml-4 flex-1">
              <div className="flex items-center justify-between">
                <p className="font-medium text-gray-900">{activity.title}</p>
                {activity.amount && (
                  <p className="font-semibold text-gray-900">
                    {formatCurrency(activity.amount)}
                  </p>
                )}
              </div>
              <p className="text-sm text-gray-500">{activity.description}</p>
              <p className="text-xs text-gray-400 mt-1">
                {formatRelativeTime(activity.time)}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default RecentActivity