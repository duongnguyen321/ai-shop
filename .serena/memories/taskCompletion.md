# Task Completion Guidelines

## Code Quality Checks
When completing any development task, ensure:

1. **Linting**: Run `npm run lint` to check code standards
2. **Type Safety**: Verify TypeScript compilation with `npx tsc --noEmit`
3. **Build Test**: Ensure `npm run build` succeeds without errors
4. **Functionality**: Test in development mode with `npm run dev`

## Testing Checklist
- [ ] Component renders without errors
- [ ] All imports resolve correctly
- [ ] TypeScript types are properly defined
- [ ] Responsive design works on mobile/desktop
- [ ] Internationalization keys are correctly implemented
- [ ] Dark/light theme compatibility maintained

## i18n Specific Checks
- [ ] All hardcoded strings replaced with translation functions
- [ ] Translation keys exist in both en.json and vi.json
- [ ] useTranslations hooks properly imported and used
- [ ] Dynamic content handled appropriately
- [ ] Pluralization handled where needed

## Database-Related Tasks
- [ ] Prisma schema updated if needed
- [ ] Database migrations created and tested
- [ ] Seed data updated if applicable
- [ ] Database queries optimized and tested

## Deployment Readiness
- [ ] No console.log statements in production code
- [ ] Environment variables properly configured
- [ ] Build artifacts optimized
- [ ] Error boundaries in place for critical components

## Documentation
- [ ] Code comments for complex logic
- [ ] README updates if public APIs changed
- [ ] Type definitions documented
- [ ] Memory files updated if architectural changes made

## Final Verification
1. Start fresh development server
2. Test primary user flows
3. Verify admin functionality
4. Check both language versions
5. Test responsive breakpoints
6. Validate accessibility features