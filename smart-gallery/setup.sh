#!/bin/bash

echo "🚀 Setting up Smart Gallery..."

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p backend/logs
mkdir -p backend/uploads
mkdir -p backend/thumbnails
mkdir -p backend/models

# Copy environment file
echo "⚙️  Setting up environment..."
cp backend/.env.example backend/.env 2>/dev/null || true

echo "📦 Installing dependencies..."
npm run install:all

echo "✅ Setup complete! You can now run:"
echo "   npm run dev    - Start development servers"
echo "   npm run build  - Build for production"
echo ""
echo "🌐 Open http://localhost:3000 in your browser"
echo "🔧 Backend API: http://localhost:5000"
