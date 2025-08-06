# Suggested Commands for Global Shop Project

## Development Commands
- `npm run dev` - Start development server (Next.js)
- `npm run build` - Build production version
- `npm run start` - Start production server
- `npm run lint` - Run ESLint for code quality
- `npm run clean` - Clean build artifacts and node_modules

## Database Commands (Prisma)
- `npx prisma generate` - Generate Prisma client
- `npx prisma db push` - Push schema changes to database
- `npx prisma db pull` - Pull schema from database
- `npx prisma studio` - Open Prisma Studio database GUI
- `npx prisma migrate dev` - Create and apply migrations
- `npx prisma migrate reset` - Reset database and apply all migrations

## Git Commands
- `git status` - Check repository status
- `git add .` - Stage all changes
- `git commit -m "action: description"` - Commit with proper format
- `git push` - Push changes to remote repository

## System Commands (macOS)
- `ls -la` - List files with details
- `cd <directory>` - Change directory
- `find . -name "*.ts" -type f` - Find TypeScript files
- `grep -r "pattern" src/` - Search for patterns in source code

## Package Management
- `npm install` - Install dependencies
- `npm install <package>` - Install new package
- `npm uninstall <package>` - Remove package
- `npm update` - Update all packages

## Code Quality
- `npx prettier --write .` - Format all files
- `npx eslint . --fix` - Fix ESLint issues automatically