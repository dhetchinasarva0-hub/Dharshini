# Smart Gallery - AI-Powered Local Image Management

A modern, AI-powered image gallery that runs locally with intelligent organization, search, and automated tagging capabilities.

![Smart Gallery Preview](docs/preview.png)

## ✨ Features

### 🎨 Modern Interface
- **Dark/Light Theme**: Beautiful, responsive UI with dark theme as default
- **Multiple View Modes**: Grid, Masonry, and List views
- **Drag & Drop**: Intuitive file uploads with progress tracking
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile

### 🤖 AI-Powered Features
- **Automatic Tagging**: AI analyzes images and generates relevant tags
- **Object Detection**: Identifies objects, people, animals, and scenes
- **Face Recognition**: Detects and clusters faces (privacy-focused)
- **Color Analysis**: Extracts dominant colors for smart filtering
- **Duplicate Detection**: Finds and manages duplicate images
- **Smart Search**: AI-enhanced search with natural language queries

### 🔍 Advanced Search & Organization
- **Multi-criteria Filtering**: Search by date, size, format, tags, and more
- **Smart Filters**: Favorites, archived, AI-tagged images
- **Folder Management**: Hierarchical folder organization
- **Bulk Operations**: Manage multiple images simultaneously
- **Search Suggestions**: Intelligent autocomplete for search terms

### 🛠️ Technical Features
- **Local Processing**: All data stays on your device
- **Fast Performance**: Optimized with SQLite and efficient caching
- **Cross-Platform**: Runs on Windows, macOS, and Linux
- **API-First**: RESTful API for integrations and extensions
- **VS Code Ready**: Complete development setup with debugging

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd smart-gallery
   ```

2. **Install dependencies**
   ```bash
   npm run setup
   ```

3. **Start development servers**
   ```bash
   npm run dev
   ```

4. **Open in VS Code**
   ```bash
   code .
   ```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### Production Build

```bash
# Build all components
npm run build

# Start production server
npm run start
```

## 🏗️ Project Structure

```
smart-gallery/
├── frontend/                 # React + TypeScript frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Application pages
│   │   ├── services/       # API client services
│   │   ├── types/          # TypeScript type definitions
│   │   └── utils/          # Utility functions
│   └── package.json
├── backend/                 # Express + TypeScript backend
│   ├── src/
│   │   ├── controllers/    # Request handlers
│   │   ├── models/         # Data models
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Express middleware
│   │   ├── services/       # Business logic services
│   │   └── utils/          # Utility functions
│   └── package.json
├── shared/                  # Shared types and utilities
├── docs/                    # Documentation
└── .vscode/                # VS Code configuration
```

## 🛠️ Development Setup

### VS Code Configuration

The project includes comprehensive VS Code configuration:

- **Extensions**: Pre-configured recommendations for optimal development
- **Debugging**: Launch configurations for frontend, backend, and full stack
- **Code Quality**: ESLint, Prettier, and TypeScript integration
- **Path Mapping**: Consistent imports with `@/` alias

### Recommended Extensions

The `.vscode/extensions.json` file includes recommendations for:
- TypeScript and JavaScript support
- React and CSS tooling
- Database and API tools
- Git integration
- Code formatting and linting

### Debug Configuration

VS Code launch configurations are set up for:
- **Debug Frontend**: React development server
- **Debug Backend**: Node.js API server
- **Debug Both**: Full-stack debugging

## 📚 API Documentation

### Images API

#### Upload Images
```http
POST /api/images/upload
Content-Type: multipart/form-data

# Upload multiple images
```

#### Search Images
```http
POST /api/images/search
Content-Type: application/json

{
  "query": "landscape",
  "tags": ["nature", "mountains"],
  "dateFrom": "2024-01-01",
  "format": ["jpg", "png"],
  "favorites": true
}
```

#### Get Image Details
```http
GET /api/images/:id
```

#### Update Image
```http
PATCH /api/images/:id
Content-Type: application/json

{
  "tags": ["vacation", "beach"],
  "description": "Summer vacation photo",
  "isFavorite": true
}
```

### AI API

#### Start AI Processing
```http
POST /api/ai/process/:imageId
Content-Type: application/json

{
  "types": ["tagging", "object-detection", "color-extraction"]
}
```

#### Get Similar Images
```http
GET /api/ai/similar/:imageId
```

### Search API

#### Get Search Suggestions
```http
GET /api/search/suggestions?q=landscape
```

#### Advanced Search
```http
POST /api/search/advanced
Content-Type: application/json

{
  "query": "sunset",
  "minWidth": 1920,
  "colorRange": ["orange", "red"],
  "hasAiTags": true
}
```

## 🧠 AI Features

### Available AI Processing Types

1. **Tagging**: Automatic tag generation based on image content
2. **Object Detection**: Identifies objects, people, animals
3. **Face Detection**: Finds and analyzes faces (privacy-focused)
4. **Color Extraction**: Extracts dominant color palettes
5. **Text Recognition**: OCR for text within images

### AI Models Used

- **MobileNet**: Lightweight image classification
- **COCO-SSD**: Object detection model
- **Face API**: Face detection and recognition
- **TensorFlow.js**: Client-side AI inference

### Privacy & Performance

- **Local Processing**: All AI processing happens on your device
- **No Cloud Dependencies**: Zero data sent to external servers
- **Configurable**: Enable/disable specific AI features
- **Performance Settings**: Choose CPU vs GPU processing

## 🎯 Usage Guide

### Basic Workflow

1. **Upload Images**
   - Drag and drop images or use the upload button
   - Supported formats: JPEG, PNG, GIF, WebP, BMP, TIFF
   - Automatic thumbnail generation

2. **Organize Images**
   - Create folders for organization
   - Add manual tags and descriptions
   - Mark favorites and archive old images

3. **Search & Filter**
   - Use the search bar for quick text search
   - Apply filters for date, size, format, etc.
   - Search by AI-generated tags

4. **AI Processing**
   - Enable automatic AI analysis in settings
   - Process images individually or in bulk
   - View AI tags and analysis results

### Advanced Features

- **Bulk Operations**: Select multiple images for batch operations
- **Duplicate Detection**: Find and manage duplicate images
- **Smart Collections**: Auto-generated collections based on AI analysis
- **Export & Sharing**: Download individual images or collections

## ⚙️ Configuration

### Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
# Server Configuration
PORT=5000
NODE_ENV=development

# AI Processing
ENABLE_GPU=false
AI_MODEL_PATH=./models

# Security
JWT_SECRET=your-secret-key
```

### Settings

Access settings at `/settings` to configure:

- **Library Path**: Set your image collection location
- **AI Features**: Enable/disable specific AI processing
- **Display Options**: Theme, view mode, sorting preferences
- **Performance**: Thumbnail size, cache settings, concurrent uploads

## 🤝 Contributing

### Development Guidelines

1. **Code Style**: Follow TypeScript and ESLint configurations
2. **Testing**: Add tests for new features
3. **Documentation**: Update README and API docs
4. **Commits**: Use conventional commit format

### Project Structure

- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Express + TypeScript + SQLite
- **State Management**: React Query for server state
- **UI Components**: Custom component library
- **Build Tools**: Vite for frontend, TypeScript for backend

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **TensorFlow.js** for client-side AI capabilities
- **Sharp** for image processing
- **React** and **Express** for the framework
- **Tailwind CSS** for styling
- **Lucide React** for icons

## 📞 Support

- **Documentation**: Check the `/docs` folder
- **Issues**: Report bugs on GitHub Issues
- **Discussions**: Use GitHub Discussions for questions

---

**Smart Gallery** - Your images, intelligently organized. 🖼️✨
