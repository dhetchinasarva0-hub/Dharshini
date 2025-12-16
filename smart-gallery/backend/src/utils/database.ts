import sqlite3 from 'sqlite3'
import { promisify } from 'util'
import path from 'path'
import fs from 'fs'
import { logger } from './logger'

const DB_PATH = path.join(process.cwd(), 'smart-gallery.db')

let db: sqlite3.Database | null = null

export async function initializeDatabase(): Promise<void> {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        logger.error('Error opening database:', err)
        reject(err)
      } else {
        logger.info('Database connected successfully')
        createTables().then(resolve).catch(reject)
      }
    })
  })
}

async function createTables(): Promise<void> {
  if (!db) throw new Error('Database not initialized')

  const tables = [
    `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      settings TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_login_at DATETIME
    )`,
    
    `CREATE TABLE IF NOT EXISTS folders (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      path TEXT NOT NULL UNIQUE,
      parent_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      modified_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      image_count INTEGER DEFAULT 0,
      cover_image TEXT,
      FOREIGN KEY (parent_id) REFERENCES folders (id)
    )`,
    
    `CREATE TABLE IF NOT EXISTS images (
      id TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      file_path TEXT NOT NULL UNIQUE,
      thumbnail_path TEXT,
      size INTEGER NOT NULL,
      width INTEGER NOT NULL,
      height INTEGER NOT NULL,
      format TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      modified_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      tags TEXT, -- JSON array
      ai_tags TEXT, -- JSON array
      metadata TEXT, -- JSON object
      folder_id TEXT,
      is_favorite BOOLEAN DEFAULT FALSE,
      is_archived BOOLEAN DEFAULT FALSE,
      duplicate_group TEXT,
      description TEXT,
      file_hash TEXT UNIQUE,
      FOREIGN KEY (folder_id) REFERENCES folders (id)
    )`,
    
    `CREATE TABLE IF NOT EXISTS ai_analysis (
      id TEXT PRIMARY KEY,
      image_id TEXT NOT NULL,
      tags TEXT, -- JSON array
      objects TEXT, -- JSON array
      faces TEXT, -- JSON array
      colors TEXT, -- JSON array
      text_content TEXT,
      confidence REAL,
      processed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (image_id) REFERENCES images (id)
    )`,
    
    `CREATE TABLE IF NOT EXISTS processing_jobs (
      id TEXT PRIMARY KEY,
      image_id TEXT NOT NULL,
      type TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      progress INTEGER DEFAULT 0,
      result TEXT,
      error TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      started_at DATETIME,
      completed_at DATETIME,
      FOREIGN KEY (image_id) REFERENCES images (id)
    )`,
    
    `CREATE TABLE IF NOT EXISTS duplicate_groups (
      id TEXT PRIMARY KEY,
      group_hash TEXT UNIQUE,
      image_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
  ]

  for (const tableSql of tables) {
    await runQuery(tableSql)
  }

  // Create indexes for better performance
  const indexes = [
    'CREATE INDEX IF NOT EXISTS idx_images_folder ON images(folder_id)',
    'CREATE INDEX IF NOT EXISTS idx_images_favorite ON images(is_favorite)',
    'CREATE INDEX IF NOT EXISTS idx_images_created ON images(created_at)',
    'CREATE INDEX IF NOT EXISTS idx_images_hash ON images(file_hash)',
    'CREATE INDEX IF NOT EXISTS idx_ai_analysis_image ON ai_analysis(image_id)',
    'CREATE INDEX IF NOT EXISTS idx_processing_jobs_status ON processing_jobs(status)',
    'CREATE INDEX IF NOT EXISTS idx_folders_parent ON folders(parent_id)',
  ]

  for (const indexSql of indexes) {
    await runQuery(indexSql)
  }
}

export function getDatabase(): sqlite3.Database {
  if (!db) {
    throw new Error('Database not initialized')
  }
  return db
}

export function runQuery(sql: string, params: any[] = []): Promise<any> {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error('Database not initialized'))
      return
    }

    db.run(sql, params, function(err) {
      if (err) {
        reject(err)
      } else {
        resolve({ changes: this.changes, lastID: this.lastID })
      }
    })
  })
}

export function getQuery(sql: string, params: any[] = []): Promise<any[]> {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error('Database not initialized'))
      return
    }

    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err)
      } else {
        resolve(rows)
      }
    })
  })
}

export function getQuerySingle(sql: string, params: any[] = []): Promise<any> {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error('Database not initialized'))
      return
    }

    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err)
      } else {
        resolve(row)
      }
    })
  })
}

export async function closeDatabase(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (db) {
      db.close((err) => {
        if (err) {
          reject(err)
        } else {
          logger.info('Database connection closed')
          db = null
          resolve()
        }
      })
    } else {
      resolve()
    }
  })
}
