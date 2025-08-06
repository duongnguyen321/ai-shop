# Code Style and Conventions

## TypeScript Requirements
- All code MUST be written in TypeScript
- Components use `.tsx` extension, other files use `.ts`
- No `.js` files allowed
- Strict TypeScript mode enabled
- Complete type declarations for all functions and props
- Avoid `any`/`unknown` types

## Code Style
- **Indentation**: 2 spaces
- **Quotes**: Single quotes for strings
- **Semicolons**: Following Prettier configuration
- **Import paths**: Use `@/*` for src imports (configured in tsconfig.json)

## Naming Conventions
- Use TypeScript interfaces for type checking
- Extend and inherit data types using `extends`
- Use `Type` for arrays containing primitive data
- Complex data types preferred over primitives

## Code Organization
- **Folder Structure**: helpers, utils, services, components
- Child components used in one screen should have their own folder
- APIs reused frequently must be well documented
- Avoid direct backend API calls - use common functions

## Documentation
- Include clear code comments
- Use JSDoc for classes and functions
- Document new features thoroughly in `docs` folder
- All documentation must be in English

## Error Handling
- Never ignore errors and warnings
- Handle errors appropriately for stability
- Remove unused variables, states, and console.log statements

## Code Quality
- Minimize redundant if/else statements
- Apply functional programming principles
- Aim for code with fewer functions
- Enforce function separation when code is reused twice

## Git Commit Format
- Format: "Action: Description"
- Example: "fixed bug: dog is not defined in house"

## Testing Requirements
- Self-testing required before pushing
- Complete features thoroughly before documentation
- Branch flow: feature -> dev -> test -> main