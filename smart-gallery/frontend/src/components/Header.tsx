import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  Search, 
  Upload, 
  Settings, 
  Grid3X3, 
  List, 
  Filter,
  Camera,
  Menu,
  X
} from 'lucide-react'
import { Button } from './ui/button'
import { Input } from './ui/input'

interface HeaderProps {
  onSearch?: (query: string) => void
  onUpload?: () => void
  onViewModeChange?: (mode: 'grid' | 'list' | 'masonry') => void
  onFilterToggle?: () => void
}

const Header: React.FC<HeaderProps> = ({ 
  onSearch, 
  onUpload, 
  onViewModeChange,
  onFilterToggle 
}) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const location = useLocation()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    onSearch?.(searchQuery)
  }

  const navigation = [
    { name: 'Gallery', href: '/gallery', icon: Camera },
    { name: 'Settings', href: '/settings', icon: Settings },
  ]

  return (
    <header className="bg-dark-100 border-b border-gray-700 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <Camera className="h-8 w-8 text-primary-500" />
              <span className="text-xl font-bold text-white">Smart Gallery</span>
            </Link>
          </div>

          {/* Search Bar - Desktop */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <form onSubmit={handleSearch} className="w-full">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search images, tags, or descriptions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4"
                />
              </div>
            </form>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-4">
            {/* Upload Button */}
            <Button
              onClick={onUpload}
              className="hidden sm:inline-flex items-center space-x-2"
              variant="default"
            >
              <Upload className="h-4 w-4" />
              <span>Upload</span>
            </Button>

            {/* View Mode Toggle */}
            <div className="hidden md:flex items-center space-x-1 bg-gray-800 rounded-lg p-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onViewModeChange?.('grid')}
                className="h-8 w-8"
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onViewModeChange?.('list')}
                className="h-8 w-8"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>

            {/* Filter Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={onFilterToggle}
              className="hidden sm:inline-flex h-8 w-8"
            >
              <Filter className="h-4 w-4" />
            </Button>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden h-8 w-8"
            >
              {isMobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-700 py-4">
            {/* Mobile Search */}
            <div className="mb-4">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4"
                  />
                </div>
              </form>
            </div>

            {/* Mobile Navigation */}
            <nav className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      location.pathname === item.href
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.name}</span>
                  </Link>
                )
              })}
            </nav>

            {/* Mobile Upload */}
            <div className="mt-4 pt-4 border-t border-gray-700">
              <Button
                onClick={() => {
                  onUpload?.()
                  setIsMobileMenuOpen(false)
                }}
                className="w-full"
                variant="default"
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload Images
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}

export default Header
