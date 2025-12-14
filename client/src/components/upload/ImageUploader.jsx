// ImageUploader.jsx - Fixed version
import { useState, useRef } from 'react'
import { FiUpload, FiX, FiImage } from 'react-icons/fi'
import { uploadService } from '../../services/upload.service.js'
import { showSuccess, handleApiError } from '../../utils/helpers.js'
import Loader from '../common/Loader.jsx'

const ImageUploader = ({
  value,
  onChange,
  multiple = false,
  maxFiles = 1,
  className = '',
}) => {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  const validateFile = (file) => {
    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
    const maxSize = 5 * 1024 * 1024 // 5MB

    if (!validTypes.includes(file.type)) {
      return 'Only JPEG, PNG, GIF, and WebP images are allowed'
    }

    if (file.size > maxSize) {
      return 'Image size must be less than 5MB'
    }

    return null
  }

  const handleFileSelect = async (event) => {
    const files = Array.from(event.target.files)
    
    if (files.length === 0) return

    if (multiple && files.length > maxFiles) {
      setError(`Maximum ${maxFiles} files allowed`)
      return
    }

    // Validate files
    for (const file of files) {
      const validationError = validateFile(file)
      if (validationError) {
        setError(validationError)
        return
      }
    }

    setUploading(true)
    setError(null)

    try {
      let uploadedUrl

      if (multiple) {
        const result = await uploadService.uploadMultipleImages(files)
        if (result.success) {
          uploadedUrl = result.data[0]?.url
        }
      } else {
        const result = await uploadService.uploadToCloudinary(files[0])
        if (result.success) {
          uploadedUrl = result.data.url
        }
      }

      if (uploadedUrl && onChange) {
        onChange(uploadedUrl)
        showSuccess('Image uploaded successfully')
      }
    } catch (err) {
      handleApiError(err, 'Failed to upload image')
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const removeImage = () => {
    onChange('')
  }

  return (
    <div className={className}>
      {/* Upload area */}
      <div
        onClick={() => !uploading && fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
          uploading
            ? 'border-gray-300 bg-gray-50'
            : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple={multiple}
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
          disabled={uploading}
        />

        {uploading ? (
          <div className="flex flex-col items-center">
            <Loader />
            <p className="mt-2 text-sm text-gray-600">Uploading...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <FiUpload className="text-gray-400 mb-2" size={24} />
            <p className="text-sm text-gray-600">
              Click to upload or drag and drop
            </p>
            <p className="text-xs text-gray-500 mt-1">
              PNG, JPG, GIF, WebP up to 5MB
            </p>
          </div>
        )}
      </div>

      {/* Error message */}
      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}

      {/* Preview */}
      {value && (
        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Preview</h4>
          <div className="relative group">
            <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
              <img
                src={value}
                alt="Uploaded"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://via.placeholder.com/400x400?text=Image+Error';
                }}
              />
            </div>
            <button
              onClick={removeImage}
              className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <FiX size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ImageUploader