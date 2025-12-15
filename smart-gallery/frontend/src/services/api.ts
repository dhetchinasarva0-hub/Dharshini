import axios from 'axios'
import { Image, SearchFilters, Folder, AIAnalysisResult } from '../types'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
})

export const galleryApi = {
  // Images
  async getImages(filters?: SearchFilters): Promise<Image[]> {
    const response = await api.post('/images/search', filters)
    return response.data
  },

  async getImage(id: string): Promise<Image> {
    const response = await api.get(`/images/${id}`)
    return response.data
  },

  async uploadImages(formData: FormData): Promise<Image[]> {
    const response = await api.post('/images/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  async updateImage(id: string, updates: Partial<Image>): Promise<Image> {
    const response = await api.patch(`/images/${id}`, updates)
    return response.data
  },

  async bulkUpdate(ids: string[], updates: Partial<Image>): Promise<void> {
    await api.patch('/images/bulk', { ids, updates })
  },

  async bulkDelete(ids: string[]): Promise<void> {
    await api.delete('/images/bulk', { data: { ids } })
  },

  async deleteImage(id: string): Promise<void> {
    await api.delete(`/images/${id}`)
  },

  async downloadImage(id: string): Promise<Blob> {
    const response = await api.get(`/images/${id}/download`, {
      responseType: 'blob',
    })
    return response.data
  },

  // Folders
  async getFolders(): Promise<Folder[]> {
    const response = await api.get('/folders')
    return response.data
  },

  async createFolder(name: string, parentId?: string): Promise<Folder> {
    const response = await api.post('/folders', { name, parentId })
    return response.data
  },

  // AI Analysis
  async getAIAnalysis(imageId: string): Promise<AIAnalysisResult> {
    const response = await api.get(`/images/${imageId}/ai-analysis`)
    return response.data
  },

  async startAIProcessing(imageId: string, types: string[]): Promise<void> {
    await api.post(`/images/${imageId}/ai-process`, { types })
  },

  async getProcessingJobs(): Promise<any[]> {
    const response = await api.get('/processing-jobs')
    return response.data
  },

  // Search
  async searchSimilar(imageId: string): Promise<Image[]> {
    const response = await api.get(`/images/${imageId}/similar`)
    return response.data
  },

  async getSearchSuggestions(query: string): Promise<string[]> {
    const response = await api.get(`/search/suggestions?q=${encodeURIComponent(query)}`)
    return response.data
  },
}
