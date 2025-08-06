# Project Overview - Global Shop

## Purpose
This is a Next.js e-commerce application called "Global Shop" built with modern web technologies. The project appears to be in early development stages with basic API structure, authentication services, and user management features.

## Tech Stack
- **Frontend**: Next.js 14.1.4, React 18, TypeScript 5
- **UI Components**: HeroUI (v2.7.9), Material-UI Icons, Framer Motion
- **Styling**: Tailwind CSS, SCSS, PostCSS, Emotion
- **Database**: Prisma ORM with PostgreSQL (configured but example shows MongoDB URL)
- **Authentication**: Currently basic - NextAuth planned to be added
- **Email**: Nodemailer
- **Caching**: Redis
- **Development**: ESLint, Prettier, TypeScript strict mode
- **Theme**: next-themes for dark/light mode support

## Current Features
- User management with roles (user, admin, superadmin)
- Basic API structure with helpers for Redis, email, response handling
- Theme switching capability
- Admin and client page layouts
- Profile API endpoints
- Authentication services (basic implementation)

## Project Structure
- `/src/app` - Next.js App Router structure
- `/src/components` - Reusable UI components
- `/src/api` - API client functions
- `/src/helpers` - Utility functions
- `/src/utils` - Additional utilities
- `/src/configs` - Configuration files
- `/src/types` - TypeScript type definitions
- `/prisma` - Database schema and migrations