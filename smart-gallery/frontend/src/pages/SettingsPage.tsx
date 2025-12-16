import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Settings, 
  Upload, 
  Database, 
  Brain, 
  FolderOpen,
  Shield,
  Palette,
  Monitor,
  Zap,
  Save,
  RefreshCw
} from 'lucide-react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { useToast } from '../components/ui/toast'

interface SettingsData {
  libraryPath: string
  autoImport: boolean
  generateThumbnails: boolean
  enableAI: boolean
  aiProcessingType: 'cpu' | 'gpu'
  theme: 'light' | 'dark' | 'system'
  viewMode: 'grid' | 'masonry' | 'list'
  sortBy: 'name' | 'date' | 'size' | 'relevance'
  itemsPerPage: number
  showHiddenFiles: boolean
  enableFaceRecognition: boolean
  enableObjectDetection: boolean
  enableColorExtraction: boolean
  duplicateDetection: boolean
  maxConcurrentUploads: number
  thumbnailSize: number
  cacheSize: number
}

const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<SettingsData>({
    libraryPath: '',
    autoImport: true,
    generateThumbnails: true,
    enableAI: true,
    aiProcessingType: 'cpu',
    theme: 'dark',
    viewMode: 'grid',
    sortBy: 'date',
    itemsPerPage: 50,
    showHiddenFiles: false,
    enableFaceRecognition: true,
    enableObjectDetection: true,
    enableColorExtraction: true,
    duplicateDetection: true,
    maxConcurrentUploads: 5,
    thumbnailSize: 256,
    cacheSize: 1000
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const { addToast } = useToast()

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      setIsLoading(true)
      // Load settings from API or localStorage
      const savedSettings = localStorage.getItem('smart-gallery-settings')
      if (savedSettings) {
        setSettings({ ...settings, ...JSON.parse(savedSettings) })
      }
    } catch (error) {
      addToast({
        title: 'Error',
        description: 'Failed to load settings',
        variant: 'destructive'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      setIsSaving(true)
      localStorage.setItem('smart-gallery-settings', JSON.stringify(settings))
      // Here you would typically save to backend
      addToast({
        title: 'Settings saved',
        description: 'Your settings have been saved successfully',
        variant: 'success'
      })
    } catch (error) {
      addToast({
        title: 'Error',
        description: 'Failed to save settings',
        variant: 'destructive'
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all settings to defaults?')) {
      const defaultSettings: SettingsData = {
        libraryPath: '',
        autoImport: true,
        generateThumbnails: true,
        enableAI: true,
        aiProcessingType: 'cpu',
        theme: 'dark',
        viewMode: 'grid',
        sortBy: 'date',
        itemsPerPage: 50,
        showHiddenFiles: false,
        enableFaceRecognition: true,
        enableObjectDetection: true,
        enableColorExtraction: true,
        duplicateDetection: true,
        maxConcurrentUploads: 5,
        thumbnailSize: 256,
        cacheSize: 1000
      }
      setSettings(defaultSettings)
    }
  }

  const updateSetting = <K extends keyof SettingsData>(key: K, value: SettingsData[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-200 flex items-center justify-center">
        <div className="loading-spinner h-8 w-8" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-200">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
              <Settings className="h-8 w-8 mr-3" />
              Settings
            </h1>
            <p className="text-gray-400">
              Configure your Smart Gallery preferences and AI features
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" onClick={handleReset}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Reset
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Settings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Library Settings */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-dark-300 rounded-lg p-6"
            >
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
                <FolderOpen className="h-5 w-5 mr-2" />
                Library Settings
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Library Path
                  </label>
                  <div className="flex space-x-2">
                    <Input
                      value={settings.libraryPath}
                      onChange={(e) => updateSetting('libraryPath', e.target.value)}
                      placeholder="Select your image library folder"
                      className="flex-1"
                    />
                    <Button variant="outline">
                      Browse
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-300">Auto Import</label>
                    <p className="text-xs text-gray-400">Automatically import new images</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.autoImport}
                    onChange={(e) => updateSetting('autoImport', e.target.checked)}
                    className="w-4 h-4 text-primary-600 bg-gray-700 border-gray-600 rounded focus:ring-primary-500"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-300">Generate Thumbnails</label>
                    <p className="text-xs text-gray-400">Create thumbnail versions for faster loading</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.generateThumbnails}
                    onChange={(e) => updateSetting('generateThumbnails', e.target.checked)}
                    className="w-4 h-4 text-primary-600 bg-gray-700 border-gray-600 rounded focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Thumbnail Size (px)
                  </label>
                  <Input
                    type="number"
                    value={settings.thumbnailSize}
                    onChange={(e) => updateSetting('thumbnailSize', parseInt(e.target.value))}
                    min={128}
                    max={1024}
                    step={32}
                  />
                </div>
              </div>
            </motion.div>

            {/* AI Settings */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-dark-300 rounded-lg p-6"
            >
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
                <Brain className="h-5 w-5 mr-2" />
                AI Processing
              </h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-300">Enable AI Features</label>
                    <p className="text-xs text-gray-400">Enable automatic image analysis</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.enableAI}
                    onChange={(e) => updateSetting('enableAI', e.target.checked)}
                    className="w-4 h-4 text-primary-600 bg-gray-700 border-gray-600 rounded focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Processing Type
                  </label>
                  <select
                    value={settings.aiProcessingType}
                    onChange={(e) => updateSetting('aiProcessingType', e.target.value as 'cpu' | 'gpu')}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                  >
                    <option value="cpu">CPU (Slower, compatible)</option>
                    <option value="gpu">GPU (Faster, requires compatible GPU)</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-300">Face Recognition</span>
                    <input
                      type="checkbox"
                      checked={settings.enableFaceRecognition}
                      onChange={(e) => updateSetting('enableFaceRecognition', e.target.checked)}
                      className="w-4 h-4 text-primary-600 bg-gray-700 border-gray-600 rounded focus:ring-primary-500"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-300">Object Detection</span>
                    <input
                      type="checkbox"
                      checked={settings.enableObjectDetection}
                      onChange={(e) => updateSetting('enableObjectDetection', e.target.checked)}
                      className="w-4 h-4 text-primary-600 bg-gray-700 border-gray-600 rounded focus:ring-primary-500"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-300">Color Extraction</span>
                    <input
                      type="checkbox"
                      checked={settings.enableColorExtraction}
                      onChange={(e) => updateSetting('enableColorExtraction', e.target.checked)}
                      className="w-4 h-4 text-primary-600 bg-gray-700 border-gray-600 rounded focus:ring-primary-500"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-300">Duplicate Detection</span>
                    <input
                      type="checkbox"
                      checked={settings.duplicateDetection}
                      onChange={(e) => updateSetting('duplicateDetection', e.target.checked)}
                      className="w-4 h-4 text-primary-600 bg-gray-700 border-gray-600 rounded focus:ring-primary-500"
                    />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Display Settings */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-dark-300 rounded-lg p-6"
            >
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
                <Monitor className="h-5 w-5 mr-2" />
                Display Settings
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Theme
                  </label>
                  <select
                    value={settings.theme}
                    onChange={(e) => updateSetting('theme', e.target.value as 'light' | 'dark' | 'system')}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                  >
                    <option value="dark">Dark</option>
                    <option value="light">Light</option>
                    <option value="system">System</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Default View Mode
                  </label>
                  <select
                    value={settings.viewMode}
                    onChange={(e) => updateSetting('viewMode', e.target.value as 'grid' | 'masonry' | 'list')}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                  >
                    <option value="grid">Grid</option>
                    <option value="masonry">Masonry</option>
                    <option value="list">List</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Sort By
                  </label>
                  <select
                    value={settings.sortBy}
                    onChange={(e) => updateSetting('sortBy', e.target.value as 'name' | 'date' | 'size' | 'relevance')}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                  >
                    <option value="date">Date</option>
                    <option value="name">Name</option>
                    <option value="size">File Size</option>
                    <option value="relevance">Relevance</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Items Per Page
                  </label>
                  <Input
                    type="number"
                    value={settings.itemsPerPage}
                    onChange={(e) => updateSetting('itemsPerPage', parseInt(e.target.value))}
                    min={10}
                    max={200}
                    step={10}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-300">Show Hidden Files</label>
                    <p className="text-xs text-gray-400">Include hidden files and folders</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.showHiddenFiles}
                    onChange={(e) => updateSetting('showHiddenFiles', e.target.checked)}
                    className="w-4 h-4 text-primary-600 bg-gray-700 border-gray-600 rounded focus:ring-primary-500"
                  />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Performance */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-dark-300 rounded-lg p-6"
            >
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <Zap className="h-5 w-5 mr-2" />
                Performance
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Max Concurrent Uploads
                  </label>
                  <Input
                    type="number"
                    value={settings.maxConcurrentUploads}
                    onChange={(e) => updateSetting('maxConcurrentUploads', parseInt(e.target.value))}
                    min={1}
                    max={20}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Cache Size (MB)
                  </label>
                  <Input
                    type="number"
                    value={settings.cacheSize}
                    onChange={(e) => updateSetting('cacheSize', parseInt(e.target.value))}
                    min={100}
                    max={10000}
                    step={100}
                  />
                </div>
              </div>
            </motion.div>

            {/* Database Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-dark-300 rounded-lg p-6"
            >
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <Database className="h-5 w-5 mr-2" />
                Database
              </h3>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Total Images:</span>
                  <span className="text-white">0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Database Size:</span>
                  <span className="text-white">0 MB</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">AI Tags:</span>
                  <span className="text-white">0</span>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="w-full mt-4"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Stats
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsPage
