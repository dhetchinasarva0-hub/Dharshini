import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from 'react-query'
import { motion } from 'framer-motion'
import { 
  ArrowLeft, 
  Download, 
  Heart, 
  Share, 
  Edit3, 
  Trash2,
  Tag,
  Camera,
  Calendar,
  MapPin,
  Info
} from 'lucide-react'
import { Button } from '../components/ui/button'
import { useToast } from '../components/ui/toast'
import { galleryApi } from '../services/api'
import { Image } from '../types'

const ImageDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { addToast } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [editedTags, setEditedTags] = useState<string[]>([])
  const [editedDescription, setEditedDescription] = useState('')

  const { data: image, isLoading, refetch } = useQuery(
    ['image', id],
    () => galleryApi.getImage(id!),
    {
      enabled: !!id,
    }
  )

  useEffect(() => {
    if (image) {
      setEditedTags(image.tags)
      setEditedDescription(image.description || '')
    }
  }, [image])

  const handleSaveEdit = async () => {
    if (!image) return

    try {
      await galleryApi.updateImage(image.id, {
        tags: editedTags,
        description: editedDescription
      })
      addToast({
        title: 'Success',
        description: 'Image updated successfully',
        variant: 'success'
      })
      setIsEditing(false)
      refetch()
    } catch (error) {
      addToast({
        title: 'Error',
        description: 'Failed to update image',
        variant: 'destructive'
      })
    }
  }

  const handleDelete = async () => {
    if (!image) return

    if (confirm('Are you sure you want to delete this image?')) {
      try {
        await galleryApi.deleteImage(image.id)
        addToast({
          title: 'Success',
          description: 'Image deleted successfully',
          variant: 'success'
        })
        navigate('/gallery')
      } catch (error) {
        addToast({
          title: 'Error',
          description: 'Failed to delete image',
          variant: 'destructive'
        })
      }
    }
  }

  const handleToggleFavorite = async () => {
    if (!image) return

    try {
      await galleryApi.updateImage(image.id, { 
        isFavorite: !image.isFavorite 
      })
      addToast({
        title: image.isFavorite ? 'Removed from favorites' : 'Added to favorites',
        variant: 'success'
      })
      refetch()
    } catch (error) {
      addToast({
        title: 'Error',
        description: 'Failed to update favorite status',
        variant: 'destructive'
      })
    }
  }

  const handleDownload = async () => {
    if (!image) return

    try {
      const blob = await galleryApi.downloadImage(image.id)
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
  }

  const addTag = (tag: string) => {
    if (tag && !editedTags.includes(tag)) {
      setEditedTags([...editedTags, tag])
    }
  }

  const removeTag = (tagToRemove: string) => {
    setEditedTags(editedTags.filter(tag => tag !== tagToRemove))
  }

  const formatFileSize = (bytes: number) => {
    const sizes = ['B', 'KB', 'MB', 'GB']
    if (bytes === 0) return '0 B'
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-200 flex items-center justify-center">
        <div className="loading-spinner h-8 w-8" />
      </div>
    )
  }

  if (!image) {
    return (
      <div className="min-h-screen bg-dark-200 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-white mb-2">Image not found</h2>
          <Button onClick={() => navigate('/gallery')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Gallery
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-200">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/gallery')}
            className="text-gray-300 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Gallery
          </Button>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              onClick={handleToggleFavorite}
              className={image.isFavorite ? 'text-red-500 border-red-500' : ''}
            >
              <Heart className={`h-4 w-4 mr-2 ${image.isFavorite ? 'fill-current' : ''}`} />
              {image.isFavorite ? 'Favorited' : 'Add to Favorites'}
            </Button>
            <Button variant="outline" onClick={handleDownload}>
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Image */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-dark-300 rounded-lg p-4"
            >
              <img
                src={image.filepath}
                alt={image.filename}
                className="w-full h-auto rounded-lg"
              />
            </motion.div>
          </div>

          {/* Details */}
          <div className="space-y-6">
            {/* Basic Info */}
            <div className="bg-dark-300 rounded-lg p-4">
              <h1 className="text-xl font-semibold text-white mb-2">
                {image.filename}
              </h1>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Dimensions:</span>
                  <span className="text-white">{image.width} × {image.height}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">File Size:</span>
                  <span className="text-white">{formatFileSize(image.size)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Format:</span>
                  <span className="text-white">{image.format.toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Created:</span>
                  <span className="text-white">
                    {new Date(image.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Camera Info */}
            {image.metadata.camera && (
              <div className="bg-dark-300 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
                  <Camera className="h-4 w-4 mr-2" />
                  Camera Info
                </h3>
                <div className="space-y-2 text-sm">
                  {image.metadata.camera && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Camera:</span>
                      <span className="text-white">{image.metadata.camera}</span>
                    </div>
                  )}
                  {image.metadata.lens && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Lens:</span>
                      <span className="text-white">{image.metadata.lens}</span>
                    </div>
                  )}
                  {image.metadata.iso && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">ISO:</span>
                      <span className="text-white">{image.metadata.iso}</span>
                    </div>
                  )}
                  {image.metadata.aperture && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Aperture:</span>
                      <span className="text-white">{image.metadata.aperture}</span>
                    </div>
                  )}
                  {image.metadata.focalLength && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Focal Length:</span>
                      <span className="text-white">{image.metadata.focalLength}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tags */}
            <div className="bg-dark-300 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-white flex items-center">
                  <Tag className="h-4 w-4 mr-2" />
                  Tags
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  <Edit3 className="h-4 w-4" />
                </Button>
              </div>

              {isEditing ? (
                <div className="space-y-3">
                  <div>
                    <input
                      type="text"
                      placeholder="Add tags (comma separated)"
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          const tags = e.currentTarget.value.split(',').map(t => t.trim())
                          tags.forEach(addTag)
                          e.currentTarget.value = ''
                        }
                      }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {editedTags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-primary-600 text-white text-xs rounded-full flex items-center"
                      >
                        {tag}
                        <button
                          onClick={() => removeTag(tag)}
                          className="ml-1 text-white hover:text-red-300"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex space-x-2">
                    <Button size="sm" onClick={handleSaveEdit}>
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setIsEditing(false)
                        setEditedTags(image.tags)
                        setEditedDescription(image.description || '')
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {image.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-primary-600 text-white text-xs rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                    {image.tags.length === 0 && (
                      <span className="text-gray-400 text-sm">No manual tags</span>
                    )}
                  </div>

                  {image.aiTags.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-400 mb-1">AI Generated:</p>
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
                </div>
              )}
            </div>

            {/* Description */}
            <div className="bg-dark-300 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
                <Info className="h-4 w-4 mr-2" />
                Description
              </h3>
              {isEditing ? (
                <textarea
                  value={editedDescription}
                  onChange={(e) => setEditedDescription(e.target.value)}
                  placeholder="Add a description..."
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm h-24 resize-none"
                />
              ) : (
                <p className="text-gray-300 text-sm">
                  {image.description || 'No description available'}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="space-y-2">
              <Button
                variant="destructive"
                className="w-full"
                onClick={handleDelete}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Image
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ImageDetailPage
