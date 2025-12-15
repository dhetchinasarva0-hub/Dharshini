import express from 'express'
import multer from 'multer'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { asyncHandler } from '../middleware/errorHandler'
import { runQuery, getQuery } from '../utils/database'
import { logger } from '../utils/logger'
import { Image, SearchFilters } from '../types'

const router = express.Router()

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/')
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}-${Date.now()}${path.extname(file.originalname)}`
    cb(null, uniqueName)
  }
})

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp|bmp|tiff/
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedTypes.test(file.mimetype)
    
    if (mimetype && extname) {
      return cb(null, true)
    } else {
      cb(new Error('Only image files are allowed'))
    }
  }
})

// Get images with search and filters
router.post('/search', asyncHandler(async (req, res) => {
  const filters: SearchFilters = req.body
  let query = 'SELECT * FROM images WHERE 1=1'
  const params: any[] = []

  // Text search
  if (filters.query) {
    query += ' AND (filename LIKE ? OR description LIKE ? OR tags LIKE ? OR ai_tags LIKE ?)'
    const searchTerm = `%${filters.query}%`
    params.push(searchTerm, searchTerm, searchTerm, searchTerm)
  }

  // Date filters
  if (filters.dateFrom) {
    query += ' AND created_at >= ?'
    params.push(filters.dateFrom)
  }
  
  if (filters.dateTo) {
    query += ' AND created_at <= ?'
    params.push(filters.dateTo)
  }

  // Format filter
  if (filters.format && filters.format.length > 0) {
    const formatPlaceholders = filters.format.map(() => '?').join(',')
    query += ` AND format IN (${formatPlaceholders})`
    params.push(...filters.format)
  }

  // Size filter
  if (filters.size?.min !== undefined) {
    query += ' AND size >= ?'
    params.push(filters.size.min * 1024 * 1024) // Convert MB to bytes
  }
  
  if (filters.size?.max !== undefined) {
    query += ' AND size <= ?'
    params.push(filters.size.max * 1024 * 1024) // Convert MB to bytes
  }

  // Favorites filter
  if (filters.favorites) {
    query += ' AND is_favorite = 1'
  }

  // Archived filter
  if (filters.archived !== undefined) {
    query += ' AND is_archived = ?'
    params.push(filters.archived ? 1 : 0)
  }

  // Sort by
  const sortField = filters.sortBy || 'created_at'
  const sortOrder = filters.sortOrder || 'DESC'
  query += ` ORDER BY ${sortField} ${sortOrder}`

  const images = await getQuery(query, params)
  
  // Parse JSON fields
  const parsedImages = images.map((img: any) => ({
    ...img,
    tags: img.tags ? JSON.parse(img.tags) : [],
    aiTags: img.aiTags ? JSON.parse(img.aiTags) : [],
    metadata: img.metadata ? JSON.parse(img.metadata) : {},
    createdAt: new Date(img.created_at),
    modifiedAt: new Date(img.modified_at)
  }))

  res.json(parsedImages)
}))

// Get single image
router.get('/:id', asyncHandler(async (req, res) => {
  const image = await getQuery(
    'SELECT * FROM images WHERE id = ?',
    [req.params.id]
  )

  if (!image.length) {
    return res.status(404).json({ success: false, error: 'Image not found' })
  }

  const img = image[0]
  const parsedImage = {
    ...img,
    tags: img.tags ? JSON.parse(img.tags) : [],
    aiTags: img.aiTags ? JSON.parse(img.aiTags) : [],
    metadata: img.metadata ? JSON.parse(img.metadata) : {},
    createdAt: new Date(img.created_at),
    modifiedAt: new Date(img.modified_at)
  }

  res.json(parsedImage)
}))

// Upload images
router.post('/upload', upload.array('images', 10), asyncHandler(async (req, res) => {
  if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
    return res.status(400).json({ success: false, error: 'No files uploaded' })
  }

  const files = req.files as Express.Multer.File[]
  const uploadedImages: Image[] = []

  for (const file of files) {
    // Generate thumbnail (placeholder - would use Sharp in real implementation)
    const thumbnailPath = `thumbnails/thumb-${file.filename}`
    
    // Generate file hash (placeholder)
    const fileHash = uuidv4()

    const imageData = {
      id: uuidv4(),
      filename: file.originalname,
      file_path: file.path,
      thumbnail_path: thumbnailPath,
      size: file.size,
      width: 1920, // Placeholder
      height: 1080, // Placeholder
      format: path.extname(file.originalname).slice(1).toLowerCase(),
      tags: JSON.stringify([]),
      ai_tags: JSON.stringify([]),
      metadata: JSON.stringify({}),
      file_hash: fileHash,
      is_favorite: 0,
      is_archived: 0
    }

    await runQuery(
      `INSERT INTO images (
        id, filename, file_path, thumbnail_path, size, width, height, format,
        tags, ai_tags, metadata, file_hash, is_favorite, is_archived
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      Object.values(imageData)
    )

    uploadedImages.push({
      ...imageData,
      createdAt: new Date(),
      modifiedAt: new Date(),
      tags: [],
      aiTags: [],
      metadata: {}
    })
  }

  logger.info(`Uploaded ${files.length} images`)

  res.json({
    success: true,
    data: uploadedImages,
    message: `Successfully uploaded ${files.length} images`
  })
}))

// Update image
router.patch('/:id', asyncHandler(async (req, res) => {
  const updates = req.body
  const allowedFields = ['tags', 'ai_tags', 'description', 'is_favorite', 'is_archived']
  
  const updateFields = Object.keys(updates).filter(key => allowedFields.includes(key))
  
  if (updateFields.length === 0) {
    return res.status(400).json({ success: false, error: 'No valid fields to update' })
  }

  const setClause = updateFields.map(field => `${field} = ?`).join(', ')
  const values = updateFields.map(field => {
    if (typeof updates[field] === 'object') {
      return JSON.stringify(updates[field])
    }
    return updates[field]
  })

  await runQuery(
    `UPDATE images SET ${setClause}, modified_at = CURRENT_TIMESTAMP WHERE id = ?`,
    [...values, req.params.id]
  )

  // Get updated image
  const updatedImage = await getQuery(
    'SELECT * FROM images WHERE id = ?',
    [req.params.id]
  )

  if (!updatedImage.length) {
    return res.status(404).json({ success: false, error: 'Image not found' })
  }

  const img = updatedImage[0]
  const parsedImage = {
    ...img,
    tags: img.tags ? JSON.parse(img.tags) : [],
    aiTags: img.aiTags ? JSON.parse(img.aiTags) : [],
    metadata: img.metadata ? JSON.parse(img.metadata) : {},
    createdAt: new Date(img.created_at),
    modifiedAt: new Date(img.modified_at)
  }

  res.json(parsedImage)
}))

// Bulk update images
router.patch('/bulk', asyncHandler(async (req, res) => {
  const { ids, updates } = req.body
  
  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ success: false, error: 'Invalid IDs provided' })
  }

  const allowedFields = ['tags', 'ai_tags', 'description', 'is_favorite', 'is_archived']
  const updateFields = Object.keys(updates).filter(key => allowedFields.includes(key))
  
  if (updateFields.length === 0) {
    return res.status(400).json({ success: false, error: 'No valid fields to update' })
  }

  const setClause = updateFields.map(field => `${field} = ?`).join(', ')
  const values = updateFields.map(field => {
    if (typeof updates[field] === 'object') {
      return JSON.stringify(updates[field])
    }
    return updates[field]
  })

  const placeholders = ids.map(() => '?').join(',')
  await runQuery(
    `UPDATE images SET ${setClause}, modified_at = CURRENT_TIMESTAMP WHERE id IN (${placeholders})`,
    [...values, ...ids]
  )

  res.json({ success: true, message: `Updated ${ids.length} images` })
}))

// Delete image
router.delete('/:id', asyncHandler(async (req, res) => {
  await runQuery('DELETE FROM images WHERE id = ?', [req.params.id])
  
  res.json({ success: true, message: 'Image deleted successfully' })
}))

// Bulk delete images
router.delete('/bulk', asyncHandler(async (req, res) => {
  const { ids } = req.body
  
  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ success: false, error: 'Invalid IDs provided' })
  }

  const placeholders = ids.map(() => '?').join(',')
  await runQuery(`DELETE FROM images WHERE id IN (${placeholders})`, ids)

  res.json({ success: true, message: `Deleted ${ids.length} images` })
}))

// Download image
router.get('/:id/download', asyncHandler(async (req, res) => {
  const image = await getQuery(
    'SELECT * FROM images WHERE id = ?',
    [req.params.id]
  )

  if (!image.length) {
    return res.status(404).json({ success: false, error: 'Image not found' })
  }

  const img = image[0]
  res.download(img.file_path, img.filename)
}))

export default router
