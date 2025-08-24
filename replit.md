# Blog Platform

## Overview

This is a modern full-stack blog platform built with React and Express. The application allows users to create, read, update, and delete blog posts with a focus on content creation and community engagement. The platform features a markdown-based editor for rich content creation, user authentication, and interactive features like comments and likes. The frontend uses modern React patterns with TypeScript, while the backend provides RESTful APIs for data management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management with React Context for auth state
- **UI Framework**: Radix UI components with Tailwind CSS for styling
- **Styling**: Tailwind CSS with CSS custom properties for theming, shadcn/ui component system
- **Forms**: React Hook Form with Zod validation for type-safe form handling

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database Integration**: Drizzle ORM configured for PostgreSQL with schema-first approach
- **Session Management**: In-memory storage with planned database persistence
- **API Design**: RESTful endpoints with `/api` prefix, structured error handling middleware

### Authentication & Authorization
- **Provider**: Firebase Authentication for user management
- **Storage**: Firestore for user profiles and blog data
- **Session Handling**: Firebase Auth state persistence with React Context
- **Protection**: Route-level protection with ProtectedRoute component wrapper

### Data Storage Solutions
- **Primary Database**: PostgreSQL via Neon Database (@neondatabase/serverless)
- **ORM**: Drizzle ORM with TypeScript-first schema definitions
- **Schema Management**: Centralized schemas in `/shared` directory with Zod validation
- **Migration Strategy**: Drizzle Kit for database migrations and schema pushing

### Content Management
- **Editor**: Custom Markdown editor with live preview functionality
- **Content Storage**: Blog posts stored with metadata (title, content, category, tags, status)
- **Media**: Support for featured images and rich content formatting
- **Categories**: Predefined categories (technology, design, business, lifestyle)

### Development & Build System
- **Build Tool**: Vite with React plugin and custom error overlay for development
- **Development Server**: Express with Vite middleware integration for HMR
- **Type Checking**: Strict TypeScript configuration with path mapping
- **Code Organization**: Monorepo structure with shared types and utilities

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Router (Wouter)
- **Build Tools**: Vite, TypeScript, ESBuild for production builds
- **HTTP Client**: Native Fetch API with TanStack Query for caching

### Database & Backend Services
- **Database**: Neon PostgreSQL (@neondatabase/serverless)
- **ORM**: Drizzle ORM with PostgreSQL driver
- **Session Store**: connect-pg-simple for PostgreSQL session storage

### Authentication & User Management
- **Firebase**: Authentication, Firestore database for user data
- **Session Management**: Firebase Auth SDK with persistence

### UI & Styling Libraries
- **Component Library**: Radix UI primitives for accessible components
- **Styling**: Tailwind CSS with PostCSS processing
- **Icons**: Lucide React icons, Font Awesome via CDN
- **Fonts**: Google Fonts (Inter, Architects Daughter, DM Sans, Fira Code, Geist Mono)

### Form Handling & Validation
- **Forms**: React Hook Form with Radix UI integration
- **Validation**: Zod for schema validation and type inference
- **Resolvers**: @hookform/resolvers for form validation integration

### Content Processing
- **Markdown**: React Markdown for content rendering
- **Date Handling**: date-fns for date formatting and manipulation
- **Text Processing**: clsx and tailwind-merge for conditional styling

### Development & Tooling
- **Development**: tsx for TypeScript execution, Replit plugins for development environment
- **Carousel**: Embla Carousel for image/content carousels
- **Command Palette**: cmdk for search and command interfaces
- **Utilities**: nanoid for ID generation, class-variance-authority for component variants