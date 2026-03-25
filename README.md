# Exxede.DIY
*La primera plataforma de desarrollo web con IA para Hispanoamérica*

[![Exxede.diy: Plataforma de Desarrollo Web con IA](./public/social_preview_index.jpg)](https://exxede.diy)

## Español
Bienvenido a Exxede.diy, la primera plataforma de desarrollo web impulsada por IA diseñada específicamente para desarrolladores hispanoamericanos. Crea, edita y despliega aplicaciones web completas a través de interacciones en lenguaje natural con soporte para múltiples proveedores de IA.

## English
Welcome to Exxede.diy, the first AI-powered full-stack web development platform designed specifically for Spanish-speaking developers. Create, edit, and deploy complete web applications through natural language interactions with support for multiple AI providers including OpenAI, Anthropic, Ollama, OpenRouter, Gemini, LMStudio, Mistral, xAI, HuggingFace, DeepSeek, and Groq models.

-----

## Tabla de Contenidos / Table of Contents

### Español
- [Características](#características)
- [Configuración](#configuración)
- [Ejecutar la Aplicación](#ejecutar-la-aplicación)
- [Aplicación de Escritorio](#aplicación-de-escritorio)
- [Scripts Disponibles](#scripts-disponibles)
- [Configuración de Proveedores IA](#configuración-de-proveedores-ia)
- [Despliegue](#despliegue)
- [Desarrollo](#desarrollo)
- [Contribuir](#contribuir)

### English
- [Features](#features)
- [Setup](#setup)
- [Run the Application](#run-the-application)
- [Desktop Application](#desktop-application)
- [Available Scripts](#available-scripts)
- [AI Provider Configuration](#ai-provider-configuration)
- [Deployment](#deployment)
- [Development](#development)
- [Contributing](#contributing)

## Features

- **🤖 Multi-Provider AI Integration**: Choose from 10+ AI providers for each prompt
- **🌐 In-Browser Development**: Full development environment powered by WebContainers
- **🖥️ Desktop Application**: Native "Exxede Studio" app for local development
- **⚡ Real-Time Preview**: Live preview with hot reload capabilities
- **📦 One-Click Deployment**: Deploy directly to multiple platforms
- **🎨 Modern UI**: Clean, responsive interface with dark/light themes
- **📁 Project Management**: Save, load, and organize your projects
- **🔧 Full-Stack Support**: Frontend and backend development in one platform
- **🚀 Website Templates**: 10+ professional templates for popular website types
- **🎛️ Enhanced Settings**: Unified chat settings with language toggle and design palette
- **🔄 Context Management**: Smart conversation reset and new task functionality

## Setup

1. Clone the repository:
```bash
git clone https://github.com/exxede-diy/exxede.diy.git
cd exxede.diy
```

2. Install dependencies:
```bash
npm install
```

3. Rename `.env.example` to `.env.local` and add your API keys:
```bash
# OpenAI
OPENAI_API_KEY=your_openai_api_key_here

# Anthropic
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# Add other provider keys as needed
```

## Run the Application

### Development Mode
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Production Build
```bash
npm run build
npm run start
```

## Desktop Application

Build and run the native desktop app "Exxede Studio":

### Development
```bash
npm run electron:dev
```

### Production Builds
```bash
# macOS
npm run electron:build:mac

# Windows  
npm run electron:build:win

# Linux
npm run electron:build:linux

# All platforms
npm run electron:build:dist
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run test` - Run tests
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript checks
- `npm run electron:dev` - Start Electron in development
- `npm run docs:dev` - Start documentation server

## AI Provider Configuration

Exxede.diy supports multiple AI providers. Configure them in your `.env.local`:

### OpenAI
```bash
OPENAI_API_KEY=sk-...
```

### Anthropic
```bash
ANTHROPIC_API_KEY=sk-ant-...
```

### Ollama (Local)
```bash
OLLAMA_API_BASE_URL=http://localhost:11434
```

### OpenRouter
```bash
OPENROUTER_API_KEY=sk-or-...
```

### Other Providers
Check the documentation for configuration details for Gemini, Mistral, xAI, HuggingFace, DeepSeek, and Groq.

## Deployment

### Cloudflare Pages
```bash
npm run deploy
```

### Docker
```bash
# Development
npm run dockerbuild
npm run dockerrun

# Production
npm run dockerbuild:prod
```

### Other Platforms
Exxede.diy can be deployed to Vercel, Netlify, or any Node.js hosting platform.

## Development

### Project Structure
```
/app                 - Main Remix application
  /components       - React components
  /routes          - Remix routes and API endpoints
  /utils           - Utility functions
  /styles          - CSS and styling
/docs               - Documentation
/electron           - Desktop application
/public             - Static assets
```

### Website Templates
Exxede.diy includes professional templates for rapid project creation:

- **E-commerce**: Product catalogs, shopping carts, payment integration
- **Social Media**: User profiles, posts, real-time interactions
- **Blog**: Clean typography, featured posts, newsletter signup
- **Search Engine**: Centered interface, voice search, dark mode
- **News & Media**: Breaking news tickers, article grids, video sections
- **Educational**: Course management, student portals, learning tools
- **Portfolio**: Project showcases, contact forms, responsive galleries
- **Entertainment**: Media streaming, event listings, interactive content
- **Business**: Corporate pages, service catalogs, team profiles
- **AI-Powered**: Chatbots, recommendation engines, smart interfaces

Access templates through the enhanced file operations system or create new projects with:
```typescript
import { createProjectFromTemplate } from '~/lib/stores/file-templates'

const files = createProjectFromTemplate('social-media-website', {
  projectName: 'My Social Platform'
})
```

### Adding New AI Providers
1. Install the provider's SDK
2. Add configuration to `app/utils/constants.ts`
3. Implement the provider in `app/lib/.server/llm/`
4. Update the UI in `app/components/chat/`

### Customizing the UI
- CSS variables are defined in `app/styles/variables.scss`
- Theme configuration in `uno.config.ts`
- Components use the `exxede-elements-*` CSS variable system
- Design palette accessible through ChatSettings component

## Contributing

We welcome contributions! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

### Development Guidelines
- Follow the existing code style
- Use TypeScript for type safety
- Test your changes thoroughly
- Update documentation as needed

## License

MIT License - see LICENSE file for details.

---

Built by Armando Diaz Silverio | Powered by React, Remix, TypeScript, and WebContainers.