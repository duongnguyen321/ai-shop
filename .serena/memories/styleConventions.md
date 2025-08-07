# Code Style & Conventions

## TypeScript Standards
- **Strict mode**: Enabled in tsconfig.json
- **Type definitions**: Explicit typing preferred
- **Interfaces**: Used for complex object structures
- **Enums**: Used for predefined constants (e.g., OrderStatus)
- **Imports**: Absolute imports with `@/` alias

## React Patterns
- **Components**: Functional components with hooks
- **Props**: Interface definitions for component props
- **State**: useState for local state, useEffect for side effects
- **Async/Await**: Preferred over Promise.then()
- **Error Handling**: Try/catch blocks with console.error

## File Naming
- **Components**: PascalCase (e.g., `AdminOrdersPage.tsx`)
- **Files**: camelCase for utilities, kebab-case for configs
- **Directories**: lowercase with hyphens where needed
- **Constants**: UPPER_SNAKE_CASE

## Import Organization
```typescript
// External libraries
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

// Internal imports - absolute paths
import { getOrders } from '@/actions/admin-orders';
import { OrderStatus } from '@prisma/client';

// Type definitions
type Order = AdminOrder;
```

## Component Structure
```typescript
'use client'; // When needed for client components

// Imports
// Type definitions  
// Constants
// Main component function
// Helper functions
// Export default
```

## Styling Approach
- **Primary**: Tailwind CSS utility classes
- **Components**: HeroUI component library
- **Custom**: SCSS for complex styles
- **Responsive**: Mobile-first approach
- **Themes**: Support for light/dark modes

## Code Formatting
- **Indentation**: 2 spaces
- **Line Length**: No strict limit but reasonable
- **Semicolons**: Present
- **Quotes**: Single quotes preferred
- **Trailing Commas**: Used in multiline structures