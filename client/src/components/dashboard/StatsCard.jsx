import { Link } from 'react-router-dom'
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi'

const StatsCard = ({ title, value, change, icon: Icon, color, link }) => {
  const isPositive = change && !change.includes('-')
  
  return (
    <Link to={link || '#'} className="block">
      <div className="card p-6 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
            {change && (
              <div className="flex items-center mt-2">
                {isPositive ? (
                  <FiTrendingUp className="text-green-500 mr-1" />
                ) : (
                  <FiTrendingDown className="text-red-500 mr-1" />
                )}
                <span className={`text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  {change}
                </span>
              </div>
            )}
          </div>
          <div className={`p-3 ${color} rounded-lg`}>
            <Icon className="text-white" size={24} />
          </div>
        </div>
      </div>
    </Link>
  )
}

export default StatsCard