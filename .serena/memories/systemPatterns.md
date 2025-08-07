# Architecture Patterns & Conventions

## Project Structure
```
/src
├── app/
│   ├── [locale]/          # Internationalized routes
│   │   ├── admin/         # Admin dashboard pages  
│   │   └── layout.tsx     # Locale-aware layout
│   ├── api/               # API routes
│   │   ├── auth/          # Authentication endpoints
│   │   ├── helpers/       # Utility functions
│   │   └── services/      # Business logic
│   └── layout.tsx         # Root layout
├── actions/               # Server actions 
├── components/            # Reusable UI components
├── hooks/                 # Custom React hooks
├── i18n/                  # Internationalization config
├── messages/              # Translation JSON files
├── lib/                   # Utility libraries
├── styles/                # Global stylesheets
└── types/                 # TypeScript type definitions
```

## Design Patterns
- **App Router**: Next.js 14 file-based routing
- **Server Actions**: Direct server functions for data mutations
- **Component Composition**: HeroUI + custom components
- **Hook Patterns**: Custom hooks for reusable logic
- **Locale Routing**: `[locale]` dynamic segments for i18n

## State Management
- Local state via useState/useEffect
- Server state via Server Actions
- Session state via NextAuth useSession
- No global state management library used

## Authentication Flow
- NextAuth v5 with Prisma adapter
- JWT strategy for session management
- Role-based access control (user/admin)

## Data Flow
- **Client**: React components → Server Actions → Database
- **API**: REST endpoints for external integrations
- **Real-time**: No WebSocket/SSE implementation detected

## Error Handling
- Try/catch in async functions
- Console.error for logging
- Error boundaries for UI crashes
- Validation via Zod schemas