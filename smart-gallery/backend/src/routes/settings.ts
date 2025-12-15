import express from 'express'
import { asyncHandler } from '../middleware/errorHandler'
import { getQuerySingle, runQuery } from '../utils/database'

const router = express.Router()

// Get all settings
router.get('/', asyncHandler(async (req, res) => {
  // For now, return default settings since we don't have user auth
  // In a real app, this would be user-specific
  const defaultSettings = {
    theme: 'dark',
    viewMode: 'grid',
    sortBy: 'date',
    itemsPerPage: 50,
    libraryPath: '',
    autoImport: true,
    generateThumbnails: true,
    enableAI: true,
    aiProcessingType: 'cpu',
    thumbnailSize: 256,
    cacheSize: 1000,
    enableFaceRecognition: true,
    enableObjectDetection: true,
    enableColorExtraction: true,
    duplicateDetection: true,
    maxConcurrentUploads: 5
  }

  res.json(defaultSettings)
}))

// Update settings
router.patch('/', asyncHandler(async (req, res) => {
  const settings = req.body
  
  // Validate settings (basic validation)
  const allowedSettings = [
    'theme', 'viewMode', 'sortBy', 'itemsPerPage', 'libraryPath',
    'autoImport', 'generateThumbnails', 'enableAI', 'aiProcessingType',
    'thumbnailSize', 'cacheSize', 'enableFaceRecognition', 
    'enableObjectDetection', 'enableColorExtraction', 'duplicateDetection',
    'maxConcurrentUploads'
  ]
  
  const validSettings: any = {}
  Object.keys(settings).forEach(key => {
    if (allowedSettings.includes(key)) {
      validSettings[key] = settings[key]
    }
  })

  // In a real app, these would be saved to user-specific settings
  // For now, we'll just return the updated settings
  res.json({
    success: true,
    settings: validSettings,
    message: 'Settings updated successfully'
  })
}))

// Get system stats
router.get('/stats', asyncHandler(async (req, res) => {
  try {
    // Get total image count
    const imageCount = await getQuerySingle('SELECT COUNT(*) as count FROM images')
    
    // Get total size
    const totalSize = await getQuerySingle('SELECT SUM(size) as total FROM images')
    
    // Get recent uploads (last 7 days)
    const recentUploads = await getQuerySingle(`
      SELECT COUNT(*) as count FROM images 
      WHERE created_at >= datetime('now', '-7 days')
    `)
    
    // Get favorite count
    const favoriteCount = await getQuerySingle('SELECT COUNT(*) as count FROM images WHERE is_favorite = 1')
    
    // Get AI processed count
    const aiProcessedCount = await getQuerySingle(`
      SELECT COUNT(DISTINCT image_id) as count FROM ai_analysis
    `)
    
    // Get total tag count
    const tagCount = await getQuerySingle(`
      SELECT 
        SUM(JSON_LENGTH(tags)) as manual_tags,
        SUM(JSON_LENGTH(ai_tags)) as ai_tags
      FROM images
    `)

    const stats = {
      totalImages: imageCount?.count || 0,
      totalSize: totalSize?.total || 0,
      recentUploads: recentUploads?.count || 0,
      favorites: favoriteCount?.count || 0,
      aiProcessed: aiProcessedCount?.count || 0,
      manualTags: tagCount?.manual_tags || 0,
      aiTags: tagCount?.ai_tags || 0,
      databaseSize: 0, // Would calculate actual DB size
      lastUpdated: new Date()
    }

    res.json(stats)
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch system stats',
      stats: {
        totalImages: 0,
        totalSize: 0,
        recentUploads: 0,
        favorites: 0,
        aiProcessed: 0,
        manualTags: 0,
        aiTags: 0,
        databaseSize: 0,
        lastUpdated: new Date()
      }
    })
  }
}))

// Database maintenance
router.post('/maintenance', asyncHandler(async (req, res) => {
  const { action } = req.body // 'vacuum', 'reindex', 'backup'
  
  switch (action) {
    case 'vacuum':
      await runQuery('VACUUM')
      res.json({ success: true, message: 'Database vacuumed successfully' })
      break
      
    case 'reindex':
      await runQuery('REINDEX')
      res.json({ success: true, message: 'Database reindexed successfully' })
      break
      
    default:
      res.status(400).json({ success: false, error: 'Invalid maintenance action' })
  }
}))

export default router
