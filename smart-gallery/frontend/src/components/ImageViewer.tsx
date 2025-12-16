import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  Heart, 
  Share,
  Info,
  Tag,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Trash2,
  Edit3
} from 'lucide-react'
import { Button } from './ui/button'
import { Image } from '../types'
import { useToast } from './ui/toast'

interface ImageViewerProps {
  image: Image
  images: Image[]
  currentIndex: number
  onClose: () => void
  onNavigate: (direction: 'prev' | 'next') => void
  onUpdate: () => void
}

const ImageViewer: React.FC<ImageViewerProps> = ({
  image,
  images,
  currentIndex,
  onClose,
  onNavigate,
  onUpdate
}) => {
  const [isLiked, setIsLiked] = useState(image.isFavorite)
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [showInfo, setShowInfo] = useState(false)
  const [showTags, setShowTags] = useState(false)
  const { addToast } = useToast()

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          onClose()
          break
        case 'ArrowLeft':
          onNavigate('prev')
          break
        case 'ArrowRight':
          onNavigate('next')
          break
        case 'f':
        case 'F':
          handleToggleFavorite()
          break
        case 'i':
        case 'I':
          setShowInfo(!showInfo)
          break
        case 't':
        case 'T':
          setShowTags(!showTags)
          break
      }
    }

    document.addEventListener('keydown', handleKeyPress)
    return () => document.removeEventListener('keydown', handleKeyPress)
  }, [onClose, onNavigate, showInfo, showTags])

  const handleToggleFavorite = useCallback(async () => {
    try {
      // API call to toggle favorite
      setIsLiked(!isLiked)
      addToast({
        title: isLiked ? 'Removed from favorites' : 'Added to favorites',
        variant: 'success'
      })
      onUpdate()
    } catch (error) {
      addToast({
        title: 'Error',
        description: 'Failed to update favorite status',
        variant: 'destructive'
      })
    }
  }, [isLiked, addToast, onUpdate])

  const handleDownload = useCallback(async () => {
    try {
      const response = await fetch(`/api/images/${image.id}/download`)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = image.filename
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      addToast({
        title: 'Download started',
        variant: 'success'
      })
    } catch (error) {
      addToast({
        title: 'Error',
        description: 'Failed to download image',
        variant: 'destructive'
      })
    }
  }, [image, addToast])

  const handleShare = useCallback(async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: image.filename,
          text: `Check out this image: ${image.filename}`,
          url: window.location.href
        })
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(window.location.href)
        addToast({
          title: 'Link copied to clipboard',
          variant: 'success'
        })
      }
    } catch (error) {
      addToast({
        title: 'Error',
        description: 'Failed to share image',
        variant: 'destructive'
      })
    }
  }, [image, addToast])

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.25, 3))
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.25, 0.5))
  const handleRotate = () => setRotation(prev => prev + 90)

  const formatFileSize = (bytes: number) => {
    const sizes = ['B', 'KB', 'MB', 'GB']
    if (bytes === 0) return '0 B'
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="image-viewer"
      onClick={onClose}
    >
      <div className="relative w-full h-full flex items-center justify-center">
        {/* Close Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-black bg-opacity-50 hover:bg-opacity-70"
        >
          <X className="h-6 w-6" />
        </Button>

        {/* Navigation Buttons */}
        {images.length > 1 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation()
                onNavigate('prev')
              }}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 bg-black bg-opacity-50 hover:bg-opacity-70"
            >
              <ChevronLeft className="h-6 w-6" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation()
                onNavigate('next')
              }}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 bg-black bg-opacity-50 hover:bg-opacity-70"
            >
              <ChevronRight className="h-6 w-6" />
            </Button>
          </>
        )}

        {/* Image Counter */}
        <div className="absolute top-4 left-4 z-10 bg-black bg-opacity-50 rounded-lg px-3 py-1 text-white text-sm">
          {currentIndex + 1} / {images.length}
        </div>

        {/* Action Bar */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10 bg-black bg-opacity-50 rounded-lg p-2 flex items-center space-x-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation()
              handleZoomOut()
            }}
            className="bg-transparent hover:bg-white hover:bg-opacity-20"
          >
            <ZoomOut className="h-5 w-5" />
          </Button>
          <span className="text-white text-sm px-2">
            {Math.round(zoom * 100)}%
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation()
              handleZoomIn()
            }}
            className="bg-transparent hover:bg-white hover:bg-opacity-20"
          >
            <ZoomIn className="h-5 w-5" />
          </Button>
          <div className="w-px h-6 bg-gray-600" />
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation()
              handleRotate()
            }}
            className="bg-transparent hover:bg-white hover:bg-opacity-20"
          >
            <RotateCw className="h-5 w-5" />
          </Button>
          <div className="w-px h-6 bg-gray-600" />
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation()
              handleToggleFavorite()
            }}
            className={`bg-transparent hover:bg-white hover:bg-opacity-20 ${
              isLiked ? 'text-red-500' : 'text-white'
            }`}
          >
            <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation()
              handleDownload()
            }}
            className="bg-transparent hover:bg-white hover:bg-opacity-20"
          >
            <Download className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation()
              handleShare()
            }}
            className="bg-transparent hover:bg-white hover:bg-opacity-20"
          >
            <Share className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation()
              setShowInfo(!showInfo)
            }}
            className={`bg-transparent hover:bg-white hover:bg-opacity-20 ${
              showInfo ? 'text-primary-500' : 'text-white'
            }`}
          >
            <Info className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation()
              setShowTags(!showTags)
            }}
            className={`bg-transparent hover:bg-white hover:bg-opacity-20 ${
              showTags ? 'text-primary-500' : 'text-white'
            }`}
          >
            <Tag className="h-5 w-5" />
          </Button>
        </div>

        {/* Image Container */}
        <div 
          className="max-w-full max-h-full overflow-hidden cursor-move"
          onClick={(e) => e.stopPropagation()}
        >
          <img
            src={image.filepath}
            alt={image.filename}
            className="max-w-none transition-transform duration-200"
            style={{
              transform: `scale(${zoom}) rotate(${rotation}deg)`,
              maxHeight: '90vh',
              maxWidth: '90vw'
            }}
            draggable={false}
          />
        </div>

        {/* Info Panel */}
        <AnimatePresence>
          {showInfo && (
            <motion.div
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              className="absolute right-4 top-16 bottom-4 w-80 bg-black bg-opacity-80 rounded-lg p-4 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-white text-lg font-semibold mb-4">Image Information</h3>
              
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-gray-400">Filename:</span>
                  <p className="text-white">{image.filename}</p>
                </div>
                
                <div>
                  <span className="text-gray-400">Dimensions:</span>
                  <p className="text-white">{image.width} × {image.height} pixels</p>
                </div>
                
                <div>
                  <span className="text-gray-400">File Size:</span>
                  <p className="text-white">{formatFileSize(image.size)}</p>
                </div>
                
                <div>
                  <span className="text-gray-400">Format:</span>
                  <p className="text-white">{image.format.toUpperCase()}</p>
                </div>
                
                <div>
                  <span className="text-gray-400">Created:</span>
                  <p className="text-white">
                    {new Date(image.createdAt).toLocaleDateString()}
                  </p>
                </div>

                {image.metadata.camera && (
                  <div>
                    <span className="text-gray-400">Camera:</span>
                    <p className="text-white">{image.metadata.camera}</p>
                  </div>
                )}

                {image.metadata.iso && (
                  <div>
                    <span className="text-gray-400">ISO:</span>
                    <p className="text-white">{image.metadata.iso}</p>
                  </div>
                )}

                {image.metadata.focalLength && (
                  <div>
                    <span className="text-gray-400">Focal Length:</span>
                    <p className="text-white">{image.metadata.focalLength}</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tags Panel */}
        <AnimatePresence>
          {showTags && (
            <motion.div
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              className="absolute right-4 top-16 bottom-4 w-80 bg-black bg-opacity-80 rounded-lg p-4 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-white text-lg font-semibold mb-4">Tags</h3>
              
              {image.tags.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-gray-400 text-sm mb-2">Manual Tags:</h4>
                  <div className="flex flex-wrap gap-2">
                    {image.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-primary-600 text-white text-xs rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {image.aiTags.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-gray-400 text-sm mb-2">AI Tags:</h4>
                  <div className="flex flex-wrap gap-2">
                    {image.aiTags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-green-600 text-white text-xs rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {(image.tags.length === 0 && image.aiTags.length === 0) && (
                <p className="text-gray-400 text-sm">No tags available for this image.</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

export default ImageViewer
