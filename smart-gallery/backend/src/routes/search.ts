import express from 'express'
import { asyncHandler } from '../middleware/errorHandler'
import { getQuery } from '../utils/database'

const router = express.Router()

// Search suggestions
router.get('/suggestions', asyncHandler(async (req, res) => {
  const query = req.query.q as string
  
  if (!query || query.length < 2) {
    return res.json([])
  }

  // Search in filenames, tags, and AI tags
  const suggestions = await getQuery(`
    SELECT DISTINCT 
      CASE 
        WHEN filename LIKE ? THEN filename
        WHEN tags LIKE ? THEN tags
        WHEN ai_tags LIKE ? THEN ai_tags
      END as suggestion
    FROM images 
    WHERE filename LIKE ? OR tags LIKE ? OR ai_tags LIKE ?
    LIMIT 10
  `, [`%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`])

  // Parse JSON arrays for tags
  const uniqueSuggestions = new Set<string>()
  suggestions.forEach((row: any) => {
    if (row.suggestion) {
      // Try to parse as JSON first (for tags)
      try {
        const parsed = JSON.parse(row.suggestion)
        if (Array.isArray(parsed)) {
          parsed.forEach((tag: string) => {
            if (tag.toLowerCase().includes(query.toLowerCase())) {
              uniqueSuggestions.add(tag)
            }
          })
        }
      } catch {
        // If not JSON, treat as filename
        if (row.suggestion.toLowerCase().includes(query.toLowerCase())) {
          uniqueSuggestions.add(row.suggestion)
        }
      }
    }
  })

  res.json(Array.from(uniqueSuggestions).slice(0, 10))
}))

// Get popular tags
router.get('/popular-tags', asyncHandler(async (req, res) => {
  const tags = await getQuery(`
    SELECT tags FROM images WHERE tags IS NOT NULL AND tags != '[]'
  `)

  const tagCounts = new Map<string, number>()
  
  tags.forEach((row: any) => {
    try {
      const parsedTags = JSON.parse(row.tags)
      if (Array.isArray(parsedTags)) {
        parsedTags.forEach((tag: string) => {
          tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1)
        })
      }
    } catch (e) {
      // Skip invalid JSON
    }
  })

  const popularTags = Array.from(tagCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([tag, count]) => ({ tag, count }))

  res.json(popularTags)
}))

// Advanced search
router.post('/advanced', asyncHandler(async (req, res) => {
  const { 
    query, 
    tags, 
    dateFrom, 
    dateTo, 
    formats, 
    minSize, 
    maxSize,
    minWidth,
    maxWidth,
    minHeight,
    maxHeight,
    favoritesOnly,
    hasAiTags,
    colorRange
  } = req.body

  let sql = `
    SELECT DISTINCT i.*, 
      (SELECT COUNT(*) FROM ai_analysis aa WHERE aa.image_id = i.id) as ai_analysis_count
    FROM images i
    WHERE 1=1
  `
  const params: any[] = []

  // Text search
  if (query) {
    sql += ` AND (i.filename LIKE ? OR i.description LIKE ? OR i.tags LIKE ? OR i.ai_tags LIKE ?)`
    const searchTerm = `%${query}%`
    params.push(searchTerm, searchTerm, searchTerm, searchTerm)
  }

  // Tag filtering
  if (tags && tags.length > 0) {
    sql += ` AND (`
    const tagConditions = tags.map(() => `i.tags LIKE ?`).join(' OR ')
    sql += tagConditions + ')'
    tags.forEach((tag: string) => {
      params.push(`%${tag}%`)
    })
  }

  // Date filtering
  if (dateFrom) {
    sql += ` AND i.created_at >= ?`
    params.push(dateFrom)
  }
  
  if (dateTo) {
    sql += ` AND i.created_at <= ?`
    params.push(dateTo)
  }

  // Format filtering
  if (formats && formats.length > 0) {
    const formatPlaceholders = formats.map(() => '?').join(',')
    sql += ` AND i.format IN (${formatPlaceholders})`
    params.push(...formats)
  }

  // Size filtering
  if (minSize) {
    sql += ` AND i.size >= ?`
    params.push(minSize * 1024 * 1024) // Convert MB to bytes
  }
  
  if (maxSize) {
    sql += ` AND i.size <= ?`
    params.push(maxSize * 1024 * 1024)
  }

  // Dimension filtering
  if (minWidth) {
    sql += ` AND i.width >= ?`
    params.push(minWidth)
  }
  
  if (maxWidth) {
    sql += ` AND i.width <= ?`
    params.push(maxWidth)
  }

  if (minHeight) {
    sql += ` AND i.height >= ?`
    params.push(minHeight)
  }
  
  if (maxHeight) {
    sql += ` AND i.height <= ?`
    params.push(maxHeight)
  }

  // Favorites
  if (favoritesOnly) {
    sql += ` AND i.is_favorite = 1`
  }

  // Has AI tags
  if (hasAiTags) {
    sql += ` AND i.ai_tags != '[]'`
  }

  sql += ` ORDER BY i.created_at DESC`

  const results = await getQuery(sql, params)
  
  // Parse JSON fields
  const parsedResults = results.map((img: any) => ({
    ...img,
    tags: img.tags ? JSON.parse(img.tags) : [],
    aiTags: img.aiTags ? JSON.parse(img.aiTags) : [],
    metadata: img.metadata ? JSON.parse(img.metadata) : {},
    createdAt: new Date(img.created_at),
    modifiedAt: new Date(img.modified_at)
  }))

  res.json(parsedResults)
}))

export default router
