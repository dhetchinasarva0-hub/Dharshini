import express from 'express'
import { v4 as uuidv4 } from 'uuid'
import { asyncHandler } from '../middleware/errorHandler'
import { runQuery, getQuery } from '../utils/database'
import { logger } from '../utils/logger'

const router = express.Router()

// Get AI analysis for an image
router.get('/analysis/:imageId', asyncHandler(async (req, res) => {
  const analysis = await getQuery(
    'SELECT * FROM ai_analysis WHERE image_id = ? ORDER BY processed_at DESC LIMIT 1',
    [req.params.imageId]
  )

  if (!analysis.length) {
    return res.status(404).json({ success: false, error: 'AI analysis not found' })
  }

  const result = analysis[0]
  const parsedAnalysis = {
    ...result,
    tags: result.tags ? JSON.parse(result.tags) : [],
    objects: result.objects ? JSON.parse(result.objects) : [],
    faces: result.faces ? JSON.parse(result.faces) : [],
    colors: result.colors ? JSON.parse(result.colors) : [],
    processedAt: new Date(result.processed_at)
  }

  res.json(parsedAnalysis)
}))

// Start AI processing for an image
router.post('/process/:imageId', asyncHandler(async (req, res) => {
  const { types } = req.body // ['tagging', 'face-detection', 'object-detection', 'color-extraction']
  
  if (!types || !Array.isArray(types) || types.length === 0) {
    return res.status(400).json({ success: false, error: 'Processing types are required' })
  }

  const jobId = uuidv4()
  
  // Create processing job
  await runQuery(
    `INSERT INTO processing_jobs (id, image_id, type, status) VALUES (?, ?, ?, ?)`,
    [jobId, req.params.id, types[0], 'pending'] // Process first type for now
  )

  // TODO: Implement actual AI processing logic here
  // This would integrate with TensorFlow.js, face-api.js, etc.
  
  logger.info(`Started AI processing job ${jobId} for image ${req.params.imageId}`)

  res.json({
    success: true,
    jobId,
    message: 'AI processing started'
  })
}))

// Get processing jobs
router.get('/jobs', asyncHandler(async (req, res) => {
  const { status } = req.query
  
  let query = 'SELECT * FROM processing_jobs'
  const params: any[] = []
  
  if (status) {
    query += ' WHERE status = ?'
    params.push(status)
  }
  
  query += ' ORDER BY created_at DESC LIMIT 50'

  const jobs = await getQuery(query, params)
  
  const parsedJobs = jobs.map((job: any) => ({
    ...job,
    result: job.result ? JSON.parse(job.result) : null,
    createdAt: new Date(job.created_at),
    startedAt: job.started_at ? new Date(job.started_at) : null,
    completedAt: job.completed_at ? new Date(job.completed_at) : null
  }))

  res.json(parsedJobs)
}))

// Get similar images based on AI analysis
router.get('/similar/:imageId', asyncHandler(async (req, res) => {
  // Get AI analysis for the target image
  const targetAnalysis = await getQuery(
    'SELECT * FROM ai_analysis WHERE image_id = ? ORDER BY processed_at DESC LIMIT 1',
    [req.params.imageId]
  )

  if (!targetAnalysis.length) {
    return res.status(404).json({ success: false, error: 'No AI analysis found for target image' })
  }

  const analysis = targetAnalysis[0]
  const tags = analysis.tags ? JSON.parse(analysis.tags) : []
  
  if (tags.length === 0) {
    return res.json([])
  }

  // Find images with similar tags
  let sql = `
    SELECT DISTINCT i.*, aa.tags as ai_tags
    FROM images i
    JOIN ai_analysis aa ON i.id = aa.image_id
    WHERE i.id != ? AND aa.tags IS NOT NULL
  `
  const params = [req.params.imageId]

  // Add tag matching conditions
  if (tags.length > 0) {
    sql += ' AND ('
    const tagConditions = tags.slice(0, 5).map(() => 'aa.tags LIKE ?').join(' OR ') // Limit to 5 tags
    sql += tagConditions + ')'
    tags.slice(0, 5).forEach((tag: string) => {
      params.push(`%${tag}%`)
    })
  }

  sql += ' ORDER BY i.created_at DESC LIMIT 20'

  const similarImages = await getQuery(sql, params)
  
  const parsedImages = similarImages.map((img: any) => ({
    ...img,
    tags: img.tags ? JSON.parse(img.tags) : [],
    aiTags: img.aiTags ? JSON.parse(img.aiTags) : [],
    metadata: img.metadata ? JSON.parse(img.metadata) : {},
    createdAt: new Date(img.created_at),
    modifiedAt: new Date(img.modified_at)
  }))

  res.json(parsedImages)
}))

// Bulk AI processing
router.post('/bulk-process', asyncHandler(async (req, res) => {
  const { imageIds, types } = req.body
  
  if (!imageIds || !Array.isArray(imageIds) || imageIds.length === 0) {
    return res.status(400).json({ success: false, error: 'Image IDs are required' })
  }

  if (!types || !Array.isArray(types) || types.length === 0) {
    return res.status(400).json({ success: false, error: 'Processing types are required' })
  }

  const jobIds: string[] = []
  
  // Create jobs for each image
  for (const imageId of imageIds) {
    const jobId = uuidv4()
    await runQuery(
      `INSERT INTO processing_jobs (id, image_id, type, status) VALUES (?, ?, ?, ?)`,
      [jobId, imageId, types[0], 'pending']
    )
    jobIds.push(jobId)
  }

  logger.info(`Started bulk AI processing for ${imageIds.length} images`)

  res.json({
    success: true,
    jobIds,
    message: `Started AI processing for ${imageIds.length} images`
  })
}))

// Update processing job status (for internal use)
router.patch('/jobs/:jobId', asyncHandler(async (req, res) => {
  const { status, progress, result, error } = req.body
  
  const updates: string[] = []
  const values: any[] = []
  
  if (status) {
    updates.push('status = ?')
    values.push(status)
  }
  
  if (progress !== undefined) {
    updates.push('progress = ?')
    values.push(progress)
  }
  
  if (result) {
    updates.push('result = ?')
    values.push(JSON.stringify(result))
  }
  
  if (error) {
    updates.push('error = ?')
    values.push(error)
  }

  if (status === 'processing' && !req.body.startedAt) {
    updates.push('started_at = CURRENT_TIMESTAMP')
  } else if (status === 'completed' || status === 'failed') {
    updates.push('completed_at = CURRENT_TIMESTAMP')
  }

  if (updates.length === 0) {
    return res.status(400).json({ success: false, error: 'No updates provided' })
  }

  values.push(req.params.jobId)

  await runQuery(
    `UPDATE processing_jobs SET ${updates.join(', ')} WHERE id = ?`,
    values
  )

  res.json({ success: true, message: 'Job updated successfully' })
}))

export default router
