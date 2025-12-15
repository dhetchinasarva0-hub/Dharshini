import React, { useState, useEffect, useCallback } from 'react'
import { useQuery } from 'react-query'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Upload, 
  Grid3X3, 
  List, 
  Filter,
  Search,
  Heart,
  Download,
  Trash2,
  Share,
  Info
} from 'lucide-react'
import Header from '../components/Header'
import ImageGrid from '../components/ImageGrid'
import ImageViewer from '../components/ImageViewer'
import SearchFilters from '../components/SearchFilters'
import { Button } from '../components/ui/button'
import { useToast } from '../components/ui/toast'
import { Image, SearchFilters as SearchFiltersType } from '../types'
import { galleryApi } from '../services/api'

const GalleryPage: React.FC = () => {
  const [images, setImages] = useState<Image[]>([])
  const [selectedImages, setSelectedImages] = useState<string[]>([])
  const [currentImageIndex, setCurrentImageIndex] = useState<number | null>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'masonry'>('grid')
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<SearchFiltersType>({})
  const { addToast } = useToast()

  // Fetch images based on filters
  const { data: imagesData, isLoading, refetch } = useQuery(
    ['images', filters],
    () => galleryApi.getImages(filters),
    {
      onSuccess: (data) => setImages(data),
    }
  )

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    try {
      const formData = new FormData()
      acceptedFiles.forEach(file => {
        formData.append('images', file)
      })

      await galleryApi.uploadImages(formData)
      addToast({
        title: 'Success',
        description: `Uploaded ${acceptedFiles.length} images successfully`,
        variant: 'success'
      })
      refetch()
    } catch (error) {
      addToast({
        title: 'Error',
        description: 'Failed to upload images',
        variant: 'destructive'
      })
    }
  }, [addToast, refetch])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp', '.bmp', '.tiff']
    },
    multiple: true
  })

  const handleImageSelect = (imageId: string, selected: boolean) => {
    if (selected) {
      setSelectedImages(prev => [...prev, imageId])
    } else {
      setSelectedImages(prev => prev.filter(id => id !== imageId))
    }
  }

  const handleBulkAction = async (action: string) => {
    try {
      switch (action) {
        case 'favorite':
          await galleryApi.bulkUpdate(selectedImages, { isFavorite: true })
          break
        case 'archive':
          await galleryApi.bulkUpdate(selectedImages, { isArchived: true })
          break
        case 'delete':
          await galleryApi.bulkDelete(selectedImages)
          break
        default:
          return
      }
      addToast({
        title: 'Success',
        description: `Applied ${action} to ${selectedImages.length} images`,
        variant: 'success'
      })
      setSelectedImages([])
      refetch()
    } catch (error) {
      addToast({
        title: 'Error',
        description: `Failed to ${action} images`,
        variant: 'destructive'
      })
    }
  }

  const handleSearch = (query: string) => {
    setFilters(prev => ({ ...prev, query }))
  }

  const handleViewImage = (imageId: string) => {
    const index = images.findIndex(img => img.id === imageId)
    setCurrentImageIndex(index)
  }

  const closeViewer = () => {
    setCurrentImageIndex(null)
  }

  const navigateImage = (direction: 'prev' | 'next') => {
    if (currentImageIndex === null) return
    
    const newIndex = direction === 'prev' 
      ? currentImageIndex > 0 ? currentImageIndex - 1 : images.length - 1
      : currentImageIndex < images.length - 1 ? currentImageIndex + 1 : 0
    
    setCurrentImageIndex(newIndex)
  }

  return (
    <div className="min-h-screen bg-dark-200">
      <Header
        onSearch={handleSearch}
        onUpload={() => {}}
        onViewModeChange={setViewMode}
        onFilterToggle={() => setShowFilters(!showFilters)}
      />

      <main className="container mx-auto px-4 py-6">
        {/* Upload Drop Zone */}
        <motion.div
          {...getRootProps()}
          className={`drop-zone mb-6 ${isDragActive ? 'active' : ''}`}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <input {...getInputProps()} />
          <div className="text-center">
            <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-lg font-medium text-white mb-2">
              {isDragActive ? 'Drop images here' : 'Upload images'}
            </p>
            <p className="text-gray-400">
              Drag and drop images here, or click to select files
            </p>
            <Button className="mt-4" variant="default">
              Choose Files
            </Button>
          </div>
        </motion.div>

        {/* Bulk Actions */}
        <AnimatePresence>
          {selectedImages.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-gray-800 rounded-lg p-4 mb-6 flex items-center justify-between"
            >
              <span className="text-white">
                {selectedImages.length} image{selectedImages.length > 1 ? 's' : ''} selected
              </span>
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleBulkAction('favorite')}
                >
                  <Heart className="h-4 w-4 mr-1" />
                  Favorite
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleBulkAction('archive')}
                >
                  <Download className="h-4 w-4 mr-1" />
                  Archive
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleBulkAction('delete')}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6"
            >
              <SearchFilters
                filters={filters}
                onChange={setFilters}
                onClose={() => setShowFilters(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Image Grid */}
        <ImageGrid
          images={images}
          viewMode={viewMode}
          selectedImages={selectedImages}
          onImageSelect={handleImageSelect}
          onImageClick={handleViewImage}
          loading={isLoading}
        />

        {/* Image Viewer */}
        {currentImageIndex !== null && images[currentImageIndex] && (
          <ImageViewer
            image={images[currentImageIndex]}
            images={images}
            currentIndex={currentImageIndex}
            onClose={closeViewer}
            onNavigate={navigateImage}
            onUpdate={refetch}
          />
        )}
      </main>
    </div>
  )
}

export default GalleryPage
