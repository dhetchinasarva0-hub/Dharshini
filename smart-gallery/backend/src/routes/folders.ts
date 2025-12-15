import express from 'express'
import { v4 as uuidv4 } from 'uuid'
import { asyncHandler } from '../middleware/errorHandler'
import { runQuery, getQuery } from '../utils/database'

const router = express.Router()

// Get all folders
router.get('/', asyncHandler(async (req, res) => {
  const folders = await getQuery('SELECT * FROM folders ORDER BY name')
  
  const parsedFolders = folders.map((folder: any) => ({
    ...folder,
    createdAt: new Date(folder.created_at),
    modifiedAt: new Date(folder.modified_at)
  }))

  res.json(parsedFolders)
}))

// Get single folder
router.get('/:id', asyncHandler(async (req, res) => {
  const folder = await getQuery(
    'SELECT * FROM folders WHERE id = ?',
    [req.params.id]
  )

  if (!folder.length) {
    return res.status(404).json({ success: false, error: 'Folder not found' })
  }

  const parsedFolder = {
    ...folder[0],
    createdAt: new Date(folder[0].created_at),
    modifiedAt: new Date(folder[0].modified_at)
  }

  res.json(parsedFolder)
}))

// Create folder
router.post('/', asyncHandler(async (req, res) => {
  const { name, parentId } = req.body
  
  if (!name) {
    return res.status(400).json({ success: false, error: 'Folder name is required' })
  }

  const folderData = {
    id: uuidv4(),
    name,
    path: name.toLowerCase().replace(/\s+/g, '-'),
    parent_id: parentId || null
  }

  await runQuery(
    'INSERT INTO folders (id, name, path, parent_id) VALUES (?, ?, ?, ?)',
    Object.values(folderData)
  )

  const createdFolder = {
    ...folderData,
    createdAt: new Date(),
    modifiedAt: new Date(),
    imageCount: 0
  }

  res.status(201).json(createdFolder)
}))

// Update folder
router.patch('/:id', asyncHandler(async (req, res) => {
  const { name } = req.body
  
  if (!name) {
    return res.status(400).json({ success: false, error: 'Folder name is required' })
  }

  await runQuery(
    'UPDATE folders SET name = ?, modified_at = CURRENT_TIMESTAMP WHERE id = ?',
    [name, req.params.id]
  )

  const updatedFolder = await getQuery(
    'SELECT * FROM folders WHERE id = ?',
    [req.params.id]
  )

  if (!updatedFolder.length) {
    return res.status(404).json({ success: false, error: 'Folder not found' })
  }

  const folder = updatedFolder[0]
  const parsedFolder = {
    ...folder,
    createdAt: new Date(folder.created_at),
    modifiedAt: new Date(folder.modified_at)
  }

  res.json(parsedFolder)
}))

// Delete folder
router.delete('/:id', asyncHandler(async (req, res) => {
  // Check if folder has images
  const imageCount = await getQuery(
    'SELECT COUNT(*) as count FROM images WHERE folder_id = ?',
    [req.params.id]
  )

  if (imageCount[0].count > 0) {
    return res.status(400).json({ 
      success: false, 
      error: 'Cannot delete folder with images. Move or delete images first.' 
    })
  }

  // Check if folder has subfolders
  const subfolderCount = await getQuery(
    'SELECT COUNT(*) as count FROM folders WHERE parent_id = ?',
    [req.params.id]
  )

  if (subfolderCount[0].count > 0) {
    return res.status(400).json({ 
      success: false, 
      error: 'Cannot delete folder with subfolders. Delete subfolders first.' 
    })
  }

  await runQuery('DELETE FROM folders WHERE id = ?', [req.params.id])
  
  res.json({ success: true, message: 'Folder deleted successfully' })
}))

export default router
