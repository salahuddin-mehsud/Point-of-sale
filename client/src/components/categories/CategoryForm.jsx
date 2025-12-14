import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { categorySchema } from '../../utils/validators.js'
import Button from '../common/Button.jsx'

const CategoryForm = ({ category, categories = [], onSubmit, onCancel }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: category || {
      name: '',
      description: '',
      parentCategory: '',
    },
  })

  const handleFormSubmit = (data) => {
    // Convert empty string to null for parentCategory
    if (data.parentCategory === '') {
      data.parentCategory = null
    }
    
    onSubmit(data)
    reset()
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div className="form-group">
        <label>Name *</label>
        <input
          {...register('name')}
          placeholder="Enter category name"
          className={errors.name ? 'border-red-500' : ''}
          disabled={isSubmitting}
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
        )}
      </div>

      <div className="form-group">
        <label>Parent Category</label>
        <select
          {...register('parentCategory')}
          className={errors.parentCategory ? 'border-red-500' : ''}
          disabled={isSubmitting}
        >
          <option value="">None (Top Level)</option>
          {categories
            .filter(cat => !category || cat._id !== category._id)
            .map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
        </select>
        {errors.parentCategory && (
          <p className="mt-1 text-sm text-red-600">{errors.parentCategory.message}</p>
        )}
      </div>

      <div className="form-group">
        <label>Description</label>
        <textarea
          {...register('description')}
          rows="3"
          placeholder="Enter category description"
          className={errors.description ? 'border-red-500' : ''}
          disabled={isSubmitting}
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button 
          type="button" 
          variant="secondary" 
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button 
          type="submit" 
          variant="primary"
          loading={isSubmitting}
        >
          {category ? 'Update' : 'Create'} Category
        </Button>
      </div>
    </form>
  )
}

export default CategoryForm