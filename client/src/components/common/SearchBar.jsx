import { useState } from 'react'
import { FiSearch, FiX } from 'react-icons/fi'
import { debounce } from '../../utils/helpers.js'

const SearchBar = ({
  placeholder = 'Search...',
  onSearch,
  delay = 300,
  className = '',
}) => {
  const [searchTerm, setSearchTerm] = useState('')

  const debouncedSearch = debounce((value) => {
    if (onSearch) {
      onSearch(value)
    }
  }, delay)

  const handleChange = (e) => {
    const value = e.target.value
    setSearchTerm(value)
    debouncedSearch(value)
  }

  const clearSearch = () => {
    setSearchTerm('')
    if (onSearch) {
      onSearch('')
    }
  }

  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <FiSearch className="text-gray-400" size={20} />
      </div>
      <input
        type="text"
        value={searchTerm}
        onChange={handleChange}
        placeholder={placeholder}
        className="pl-10 pr-10 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
      {searchTerm && (
        <button
          onClick={clearSearch}
          className="absolute inset-y-0 right-0 pr-3 flex items-center"
        >
          <FiX className="text-gray-400 hover:text-gray-600" size={20} />
        </button>
      )}
    </div>
  )
}

export default SearchBar