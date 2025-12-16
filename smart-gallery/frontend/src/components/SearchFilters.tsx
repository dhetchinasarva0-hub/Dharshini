import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Calendar, Tag, Image, Folder, Star, Archive } from 'lucide-react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { SearchFilters as SearchFiltersType } from '../types'

interface SearchFiltersProps {
  filters: SearchFiltersType
  onChange: (filters: SearchFiltersType) => void
  onClose: () => void
}

const SearchFilters: React.FC<SearchFiltersProps> = ({ filters, onChange, onClose }) => {
  const [localFilters, setLocalFilters] = useState<SearchFiltersType>(filters)

  const handleApply = () => {
    onChange(localFilters)
    onClose()
  }

  const handleClear = () => {
    const emptyFilters = {}
    setLocalFilters(emptyFilters)
    onChange(emptyFilters)
    onClose()
  }

  const handleDateChange = (field: 'from' | 'to', value: string) => {
    setLocalFilters(prev => ({
      ...prev,
      [field === 'from' ? 'dateFrom' : 'dateTo']: value ? new Date(value) : undefined
    }))
  }

  const toggleFormat = (format: string) => {
    setLocalFilters(prev => ({
      ...prev,
      format: prev.format?.includes(format)
        ? prev.format.filter(f => f !== format)
        : [...(prev.format || []), format]
    }))
  }

  const formatOptions = ['JPEG', 'PNG', 'GIF', 'WebP', 'TIFF', 'BMP']

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-gray-800 rounded-lg p-6 shadow-lg"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Search Filters</h3>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Date Range */}
        <div>
          <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
            <Calendar className="h-4 w-4 mr-1" />
            Date Range
          </label>
          <div className="space-y-2">
            <div>
              <label className="block text-xs text-gray-400 mb-1">From</label>
              <Input
                type="date"
                value={localFilters.dateFrom?.toISOString().split('T')[0] || ''}
                onChange={(e) => handleDateChange('from', e.target.value)}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">To</label>
              <Input
                type="date"
                value={localFilters.dateTo?.toISOString().split('T')[0] || ''}
                onChange={(e) => handleDateChange('to', e.target.value)}
                className="w-full"
              />
            </div>
          </div>
        </div>

        {/* File Format */}
        <div>
          <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
            <Image className="h-4 w-4 mr-1" />
            File Format
          </label>
          <div className="space-y-2">
            {formatOptions.map(format => (
              <label key={format} className="flex items-center">
                <input
                  type="checkbox"
                  checked={localFilters.format?.includes(format) || false}
                  onChange={() => toggleFormat(format)}
                  className="w-4 h-4 text-primary-600 bg-gray-700 border-gray-600 rounded focus:ring-primary-500 focus:ring-2"
                />
                <span className="ml-2 text-sm text-gray-300">{format}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Special Filters */}
        <div>
          <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
            <Star className="h-4 w-4 mr-1" />
            Special
          </label>
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={localFilters.favorites || false}
                onChange={(e) => setLocalFilters(prev => ({
                  ...prev,
                  favorites: e.target.checked || undefined
                }))}
                className="w-4 h-4 text-primary-600 bg-gray-700 border-gray-600 rounded focus:ring-primary-500 focus:ring-2"
              />
              <span className="ml-2 text-sm text-gray-300">Favorites only</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={localFilters.archived || false}
                onChange={(e) => setLocalFilters(prev => ({
                  ...prev,
                  archived: e.target.checked || undefined
                }))}
                className="w-4 h-4 text-primary-600 bg-gray-700 border-gray-600 rounded focus:ring-primary-500 focus:ring-2"
              />
              <span className="ml-2 text-sm text-gray-300">Include archived</span>
            </label>
          </div>
        </div>

        {/* File Size */}
        <div>
          <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
            File Size (MB)
          </label>
          <div className="space-y-2">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Min</label>
              <Input
                type="number"
                placeholder="0"
                value={localFilters.size?.min || ''}
                onChange={(e) => setLocalFilters(prev => ({
                  ...prev,
                  size: {
                    ...prev.size,
                    min: e.target.value ? parseFloat(e.target.value) : undefined
                  }
                }))}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Max</label>
              <Input
                type="number"
                placeholder="No limit"
                value={localFilters.size?.max || ''}
                onChange={(e) => setLocalFilters(prev => ({
                  ...prev,
                  size: {
                    ...prev.size,
                    max: e.target.value ? parseFloat(e.target.value) : undefined
                  }
                }))}
                className="w-full"
              />
            </div>
          </div>
        </div>

        {/* Dimensions */}
        <div>
          <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
            Dimensions (pixels)
          </label>
          <div className="space-y-2">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Min Width</label>
              <Input
                type="number"
                placeholder="0"
                value={localFilters.dimensions?.width || ''}
                onChange={(e) => setLocalFilters(prev => ({
                  ...prev,
                  dimensions: {
                    ...prev.dimensions,
                    width: e.target.value ? parseInt(e.target.value) : undefined
                  }
                }))}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Min Height</label>
              <Input
                type="number"
                placeholder="0"
                value={localFilters.dimensions?.height || ''}
                onChange={(e) => setLocalFilters(prev => ({
                  ...prev,
                  dimensions: {
                    ...prev.dimensions,
                    height: e.target.value ? parseInt(e.target.value) : undefined
                  }
                }))}
                className="w-full"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end space-x-2 mt-6 pt-4 border-t border-gray-700">
        <Button variant="outline" onClick={handleClear}>
          Clear All
        </Button>
        <Button variant="default" onClick={handleApply}>
          Apply Filters
        </Button>
      </div>
    </motion.div>
  )
}

export default SearchFilters
