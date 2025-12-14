import { NavLink } from 'react-router-dom'
import {
  FiHome,
  FiPackage,
  FiLayers,
  FiShoppingCart,
  FiFileText,
  FiBarChart2,
  FiSettings,
} from 'react-icons/fi'

const Sidebar = () => {
  const navItems = [
    { path: '/dashboard', icon: FiHome, label: 'Dashboard' },
    { path: '/products', icon: FiPackage, label: 'Products' },
    { path: '/categories', icon: FiLayers, label: 'Categories' },
    { path: '/pos', icon: FiShoppingCart, label: 'POS' },
    { path: '/invoices', icon: FiFileText, label: 'Invoices' },
    { path: '/reports', icon: FiBarChart2, label: 'Reports' },
    { path: '/settings', icon: FiSettings, label: 'Settings' },
  ]

  return (
    <aside className="hidden lg:block w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-4rem)]">
      <nav className="p-4">
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`
                }
              >
                <item.icon className="mr-3" size={20} />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Quick stats */}
        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Quick Stats</h3>
          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-500">Today's Sales</p>
              <p className="text-lg font-semibold text-gray-900">$1,250.00</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Low Stock Items</p>
              <p className="text-lg font-semibold text-red-600">8</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Pending Invoices</p>
              <p className="text-lg font-semibold text-yellow-600">3</p>
            </div>
          </div>
        </div>
      </nav>
    </aside>
  )
}

export default Sidebar