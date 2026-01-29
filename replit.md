# Script-to-Image Generation Application

## Overview

This is a web application that converts scripts into visual content by extracting characters and generating images. Users can paste a script, have the AI analyze it to identify characters, generate character portraits, and then create scene images based on the script content. The application uses Google's Gemini AI for script analysis and image generation.

The workflow consists of two main stages:
1. **Character Setup** - Script analysis and character portrait generation
2. **Scene Generation** - Creating images for individual scenes with the established characters

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool

**UI Component Library**: Shadcn/ui (based on Radix UI primitives) with Tailwind CSS for styling
- Follows Material Design 3 principles for productivity-focused interfaces
- Custom color system with support for light/dark themes
- Responsive layout system with mobile-first approach

**State Management**: 
- TanStack Query (React Query) for server state management
- Local React state for UI interactions
- No global state management library (keeps state local and focused)

**Routing**: Wouter for lightweight client-side routing

**Key Design Patterns**:
- Single-page application with minimal routes
- Component composition using Radix UI primitives
- Custom hooks for reusable logic (theme, mobile detection, toast notifications)
- Type-safe API communication with Zod schema validation

### Backend Architecture

**Framework**: Express.js (Node.js) with TypeScript

**API Design**: RESTful endpoints for script analysis and image generation
- `/api/analyze-script` - Analyzes script text and extracts character information
- `/api/generate-image` - Generates images based on prompts (for characters or scenes)
- `/api/generate-scene-prompt` - Creates AI-optimized prompts for scene images

**Server Structure**:
- Request validation using Zod schemas (shared between client and server)
- In-memory storage for session data (can be extended to database)
- Static file serving for generated images
- Middleware for JSON parsing and request logging

**Build Process**:
- esbuild for server bundling (optimizes cold start by bundling dependencies)
- Separate client and server build processes
- Production-ready with optimized bundle sizes

### Data Storage Solutions

**Current Implementation**: In-memory storage using Maps
- Character storage with CRUD operations
- Scene storage for generated content
- Designed with interface abstraction (`IStorage`) to allow easy database integration

**Database Ready**: 
- Drizzle ORM configured for PostgreSQL
- Schema definitions prepared in `shared/schema.ts`
- Neon Database serverless client included
- Migration system set up via drizzle-kit

**Data Models**:
- **Character**: name, description, appearance, imagePrompt, generatedImageUrl, status
- **Scene**: index, script, imagePrompt, characterIds, generatedImageUrl, status
- **Project**: mainScript, characters array, scenes array, current stage

### Authentication and Authorization

**Current State**: No authentication implemented

**Design Notes**:
- Dependencies included for future auth implementation (passport, express-session)
- Session store configured (connect-pg-simple for PostgreSQL sessions)
- Session middleware placeholder in server setup

### External Dependencies

**Google Gemini AI** (`@google/genai`):
- Primary AI service for script analysis
- Character extraction with detailed descriptions
- Image generation capabilities (Google Imagen 3)
- API key provided by user via the settings panel input field
- Dynamic GoogleGenAI instance creation per request (createAI function)

**Neon Database** (`@neondatabase/serverless`):
- Serverless PostgreSQL database (configured but not actively used)
- Connection via `DATABASE_URL` environment variable
- Optimized for edge/serverless deployments

**Development Tools**:
- Replit-specific plugins for development experience (vite plugins for cartographer, dev banner, runtime error overlay)
- Hot module replacement via Vite
- TypeScript for type safety across the stack

**Image Storage**:
- Local file system (`/uploads` directory)
- Served as static files via Express
- Can be extended to cloud storage (S3, Cloudinary, etc.)

### Shared Code Architecture

**Type Safety**: Zod schemas defined in `shared/schema.ts` provide:
- Runtime validation
- TypeScript type inference
- Single source of truth for data structures
- Shared between client and server

**Path Aliases**: Configured in tsconfig and vite.config
- `@/*` for client source files
- `@shared/*` for shared schemas and types
- `@assets/*` for static assets

This architecture prioritizes developer experience, type safety, and easy extensibility while maintaining a clear separation between client and server concerns.