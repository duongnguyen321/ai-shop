# Task Completion Checklist

## Before Pushing Code
1. **Code Quality**
   - Run `npm run lint` to check for ESLint issues
   - Ensure all TypeScript types are properly defined
   - Remove any unused variables, states, console.log statements
   - Verify no `any`/`unknown` types are used

2. **Testing**
   - Conduct thorough self-testing
   - Test feature functionality completely
   - Verify error handling works correctly

3. **Documentation**
   - Add JSDoc comments for new functions/classes
   - Update relevant documentation in `docs` folder
   - Ensure code comments are clear and helpful

4. **Code Formatting**
   - Code should be formatted with 2 spaces indentation
   - Single quotes for strings
   - Run prettier if available

5. **Database Changes**
   - If schema changes made, run `npx prisma generate`
   - Test database operations thoroughly
   - Verify migrations work correctly

6. **Build Verification**
   - Run `npm run build` to ensure production build works
   - Verify no build errors or warnings

7. **Git Best Practices**
   - Use proper commit message format: "Action: Description"
   - Stage only necessary files
   - Review changes before committing

## Development Flow
1. Create feature branch from dev
2. Implement feature following all conventions
3. Complete self-testing
4. Document thoroughly
5. Push to feature branch
6. Merge feature -> dev -> test -> main (after thorough testing)

## Environment Setup
- Ensure .env file is properly configured
- Verify database connection works
- Check Redis connection if using caching features
- Test email functionality if modified