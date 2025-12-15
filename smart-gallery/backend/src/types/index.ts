export interface Image {
  id: string
  filename: string
  filepath: string
  thumbnail: string
  size: number
  width: number
  height: number
  format: string
  createdAt: Date
  modifiedAt: Date
  tags: string[]
  aiTags: string[]
  metadata: ImageMetadata
  folderId?: string
  isFavorite: boolean
  isArchived: boolean
  duplicateGroup?: string
  description?: string
  hash: string
}

export interface ImageMetadata {
  camera?: string
  lens?: string
  iso?: number
  aperture?: string
  shutterSpeed?: string
  focalLength?: string
  dateTaken?: Date
  gps?: {
    latitude: number
    longitude: number
  }
}

export interface Folder {
  id: string
  name: string
  path: string
  parentId?: string
  createdAt: Date
  modifiedAt: Date
  imageCount: number
  coverImage?: string
}

export interface SearchFilters {
  query?: string
  tags?: string[]
  dateFrom?: Date
  dateTo?: Date
  format?: string[]
  size?: {
    min?: number
    max?: number
  }
  dimensions?: {
    width?: number
    height?: number
  }
  folderIds?: string[]
  favorites?: boolean
  archived?: boolean
  aiTags?: string[]
}

export interface AIAnalysisResult {
  id: string
  imageId: string
  tags: string[]
  objects: DetectedObject[]
  faces: DetectedFace[]
  colors: ColorInfo[]
  text?: string
  confidence: number
  processedAt: Date
}

export interface DetectedObject {
  label: string
  confidence: number
  boundingBox: {
    x: number
    y: number
    width: number
    height: number
  }
}

export interface DetectedFace {
  confidence: number
  boundingBox: {
    x: number
    y: number
    width: number
    height: number
  }
  attributes?: {
    age?: number
    gender?: string
    emotion?: string
  }
}

export interface ColorInfo {
  hex: string
  rgb: [number, number, number]
  percentage: number
  name?: string
}

export interface ProcessingJob {
  id: string
  imageId: string
  type: 'tagging' | 'face-detection' | 'object-detection' | 'color-extraction' | 'duplicate-detection'
  status: 'pending' | 'processing' | 'completed' | 'failed'
  progress: number
  result?: any
  error?: string
  createdAt: Date
  startedAt?: Date
  completedAt?: Date
}

export interface User {
  id: string
  username: string
  email: string
  settings: UserSettings
  createdAt: Date
  lastLoginAt?: Date
}

export interface UserSettings {
  theme: 'light' | 'dark' | 'system'
  viewMode: 'grid' | 'masonry' | 'list'
  sortBy: 'name' | 'date' | 'size' | 'relevance'
  itemsPerPage: number
  libraryPath?: string
  autoImport: boolean
  generateThumbnails: boolean
  enableAI: boolean
  aiProcessingType: 'cpu' | 'gpu'
  thumbnailSize: number
  cacheSize: number
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}
