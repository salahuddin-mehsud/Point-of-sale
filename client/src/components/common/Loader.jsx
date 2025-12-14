const Loader = ({ size = 'md', fullScreen = false }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  }

  const loader = (
    <div className="flex items-center justify-center">
      <div
        className={`${sizeClasses[size]} loading-spinner`}
        style={{ borderTopColor: 'transparent' }}
      ></div>
    </div>
  )

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white bg-opacity-75 z-50 flex items-center justify-center">
        {loader}
      </div>
    )
  }

  return loader
}

export default Loader