export interface Image {
  id: string;
  filename: string;
  filepath: string;
  thumbnail: string;
  size: number;
  width: number;
  height: number;
  format: string;
  createdAt: Date;
  modifiedAt: Date;
  tags: string[];
  aiTags: string[];
  metadata: {
    camera?: string;
    lens?: string;
    iso?: number;
    aperture?: string;
    shutterSpeed?: string;
    focalLength?: string;
    dateTaken?: Date;
  };
  folder: string;
  isFavorite: boolean;
  isArchived: boolean;
  duplicateGroup?: string;
  description?: string;
}

export interface Folder {
  id: string;
  name: string;
  path: string;
  parentId?: string;
  createdAt: Date;
  modifiedAt: Date;
  imageCount: number;
  coverImage?: string;
}

export interface SearchFilters {
  query?: string;
  tags?: string[];
  dateFrom?: Date;
  dateTo?: Date;
  format?: string[];
  size?: {
    min?: number;
    max?: number;
  };
  dimensions?: {
    width?: number;
    height?: number;
  };
  folders?: string[];
  favorites?: boolean;
  archived?: boolean;
}

export interface GalleryState {
  images: Image[];
  folders: Folder[];
  selectedImages: string[];
  currentFolder?: string;
  filters: SearchFilters;
  viewMode: 'grid' | 'list' | 'masonry';
  sortBy: 'name' | 'date' | 'size' | 'relevance';
  sortOrder: 'asc' | 'desc';
  loading: boolean;
  error?: string;
}

export interface AIAnalysisResult {
  id: string;
  imageId: string;
  tags: string[];
  objects: DetectedObject[];
  faces: DetectedFace[];
  colors: ColorInfo[];
  text?: string;
  confidence: number;
  processedAt: Date;
}

export interface DetectedObject {
  label: string;
  confidence: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface DetectedFace {
  confidence: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  attributes?: {
    age?: number;
    gender?: string;
    emotion?: string;
  };
}

export interface ColorInfo {
  hex: string;
  rgb: [number, number, number];
  percentage: number;
  name?: string;
}

export interface ProcessingJob {
  id: string;
  imageId: string;
  type: 'tagging' | 'face-detection' | 'object-detection' | 'color-extraction' | 'duplicate-detection';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  result?: any;
  error?: string;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
}
