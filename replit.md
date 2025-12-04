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

**Implementation**: Replit Auth with Google Login Support

**Key Features**:
- OpenID Connect (OIDC) authentication via Replit Identity
- Supports Google, GitHub, X, Apple, and email/password login
- PostgreSQL session storage for persistent sessions
- Per-user API key storage (encrypted in database)

**Auth Flow**:
1. Unauthenticated users see Landing page (`/`) with login button
2. `/api/login` initiates OAuth flow with Replit/Google
3. `/api/callback` handles OAuth response and creates session
4. Authenticated users see Home page with API key setup dialog
5. `/api/logout` destroys session and redirects to Replit logout

**Key Files**:
- `server/replitAuth.ts` - Passport/OIDC configuration, session middleware
- `server/storage.ts` - User CRUD operations, API key storage
- `client/src/hooks/useAuth.ts` - Auth state management hook
- `client/src/pages/landing.tsx` - Login page for unauthenticated users

**Security Notes**:
- API keys stored server-side, never exposed to frontend
- Session cookies: secure in production, relaxed for local dev
- API key validation: must start with "AIza" and be 30+ characters
- All API routes protected with `isAuthenticated` middleware

### External Dependencies

**Google Gemini AI** (`@google/genai`):
- Primary AI service for script analysis
- Character extraction with detailed descriptions
- Image generation capabilities
- Configured via per-user API key (stored in database after login)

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