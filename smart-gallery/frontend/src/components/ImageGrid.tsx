import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Heart, 
  Download, 
  Info, 
  Grid3X3,
  Calendar,
  FileImage
} from 'lucide-react'
import { Image } from '../types'

interface ImageGridProps {
  images: Image[]
  viewMode: 'grid' | 'list' | 'masonry'
  selectedImages: string[]
  onImageSelect: (imageId: string, selected: boolean) => void
  onImageClick: (imageId: string) => void
  loading?: boolean
}

const ImageGrid: React.FC<ImageGridProps> = ({
  images,
  viewMode,
  selectedImages,
  onImageSelect,
  onImageClick,
  loading
}) => {
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set())

  const handleImageLoad = (imageId: string) => {
    setLoadedImages(prev => new Set(prev).add(imageId))
  }

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>, imageId: string) => {
    e.stopPropagation()
    onImageSelect(imageId, e.target.checked)
  }

  const formatFileSize = (bytes: number) => {
    const sizes = ['B', 'KB', 'MB', 'GB']
    if (bytes === 0) return '0 B'
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(date))
  }

  if (loading) {
    return (
      <div className={`
        ${viewMode === 'grid' ? 'gallery-grid' : 
          viewMode === 'masonry' ? 'masonry-grid' : 'space-y-4'}
      `}>
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="skeleton h-64 rounded-lg" />
        ))}
      </div>
    )
  }

  if (images.length === 0) {
    return (
      <div className="text-center py-12">
        <FileImage className="mx-auto h-24 w-24 text-gray-500 mb-4" />
        <h3 className="text-xl font-medium text-gray-300 mb-2">No images found</h3>
        <p className="text-gray-500">
          Upload some images to get started with your smart gallery.
        </p>
      </div>
    )
  }

  const gridClasses = {
    grid: 'gallery-grid',
    list: 'space-y-4',
    masonry: 'masonry-grid'
  }

  return (
    <div className={gridClasses[viewMode]}>
      <AnimatePresence mode="popLayout">
        {images.map((image, index) => (
          <motion.div
            key={image.id}
            layout
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className={`
              image-item group
              ${viewMode === 'list' ? 'flex items-center p-4 bg-dark-300' : ''}
              ${selectedImages.includes(image.id) ? 'ring-2 ring-primary-500' : ''}
            `}
            onClick={() => onImageClick(image.id)}
          >
            {/* Selection Checkbox */}
            <div className="absolute top-2 left-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
              <input
                type="checkbox"
                checked={selectedImages.includes(image.id)}
                onChange={(e) => handleCheckboxChange(e, image.id)}
                className="w-4 h-4 text-primary-600 bg-gray-800 border-gray-600 rounded focus:ring-primary-500"
              />
            </div>

            {/* Favorite Indicator */}
            {image.isFavorite && (
              <div className="absolute top-2 right-2 z-10">
                <Heart className="h-4 w-4 text-red-500 fill-current" />
              </div>
            )}

            {/* Image Container */}
            <div className={`
              ${viewMode === 'list' ? 'w-24 h-24 flex-shrink-0' : 'aspect-square'} 
              relative overflow-hidden rounded-lg bg-dark-300
            `}>
              {!loadedImages.has(image.id) && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="loading-spinner h-6 w-6" />
                </div>
              )}
              <img
                src={image.thumbnail}
                alt={image.filename}
                className={`
                  w-full h-full object-cover transition-all duration-300
                  ${loadedImages.has(image.id) ? 'opacity-100' : 'opacity-0'}
                  group-hover:scale-110
                `}
                onLoad={() => handleImageLoad(image.id)}
                loading="lazy"
              />
              
              {/* Overlay Actions */}
              <div className="image-overlay">
                <div className="image-actions">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onImageClick(image.id)
                    }}
                    className="p-2 bg-black bg-opacity-50 rounded-full hover:bg-opacity-70 transition-colors"
                  >
                    <Info className="h-4 w-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      // Handle download
                    }}
                    className="p-2 bg-black bg-opacity-50 rounded-full hover:bg-opacity-70 transition-colors"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Image Info */}
            <div className={`
              ${viewMode === 'list' ? 'ml-4 flex-1' : 'mt-2 px-1'}
            `}>
              <h3 className="text-sm font-medium text-white truncate" title={image.filename}>
                {image.filename}
              </h3>
              
              <div className="mt-1 flex items-center text-xs text-gray-400 space-x-2">
                <span>{image.width} × {image.height}</span>
                <span>•</span>
                <span>{formatFileSize(image.size)}</span>
              </div>
              
              <div className="mt-1 flex items-center text-xs text-gray-400">
                <Calendar className="h-3 w-3 mr-1" />
                <span>{formatDate(image.createdAt)}</span>
              </div>

              {/* Tags Preview */}
              {viewMode !== 'list' && (image.tags.length > 0 || image.aiTags.length > 0) && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {[...image.tags, ...image.aiTags].slice(0, 3).map((tag, i) => (
                    <span
                      key={i}
                      className="px-1.5 py-0.5 bg-gray-700 text-xs rounded text-gray-300 truncate max-w-[80px]"
                      title={tag}
                    >
                      {tag}
                    </span>
                  ))}
                  {[...image.tags, ...image.aiTags].length > 3 && (
                    <span className="px-1.5 py-0.5 bg-gray-700 text-xs rounded text-gray-300">
                      +{[...image.tags, ...image.aiTags].length - 3}
                    </span>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export default ImageGrid
