# Suggested Development Commands

## Development Workflow
```bash
# Start development server
npm run dev

# Build for production  
npm run build

# Start production server
npm run start

# Lint code
npm run lint

# Clean build artifacts and dependencies
npm run clean

# Database operations
npx tsx prisma/seed.ts  # Seed database
npx prisma generate     # Generate Prisma client
npx prisma migrate dev  # Run migrations
npx prisma studio       # Database GUI
```

## Testing & Quality
```bash
# Code linting
npm run lint

# Type checking
npx tsc --noEmit

# Format code (if Prettier configured)
npx prettier --write .
```

## Database Management
```bash
# Generate Prisma client after schema changes
npx prisma generate

# Create and apply migration
npx prisma migrate dev --name <migration-name>

# Reset database (destructive)
npx prisma migrate reset

# View database in browser
npx prisma studio
```

## Deployment Preparation
```bash
# Build and test production bundle
npm run build
npm run start

# Check bundle size
npm run build && du -sh .next
```

## Internationalization
```bash
# Extract translation keys (manual process)
# Edit /src/messages/en.json and /src/messages/vi.json
# Test translations by changing locale in browser URL
```

## System Commands (macOS)
```bash
# File operations
ls -la                    # List files with details
find . -name "*.tsx"      # Find TypeScript files
grep -r "useTranslations" src/  # Search for patterns
```

## Development Server
- Default port: 3000
- Access: http://localhost:3000
- Admin panel: http://localhost:3000/[locale]/admin
- API routes: http://localhost:3000/api/*