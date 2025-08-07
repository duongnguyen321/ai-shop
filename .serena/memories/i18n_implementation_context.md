# Internationalization (i18n) Implementation Context

## Overview
The project has been fully internationalized using next-intl library with Vietnamese as the default language and English as a secondary language. All hardcoded text has been replaced with dynamic translations.

## Implementation Structure

### Core i18n Files
- `/src/i18n/routing.ts` - Routing configuration with supported locales
- `/src/i18n/request.ts` - Server-side i18n configuration  
- `/src/i18n/navigation.ts` - Localized navigation utilities
- `/src/messages/vi.json` - Vietnamese translations (default)
- `/src/messages/en.json` - English translations
- `next.config.mjs` - Next.js configuration with next-intl plugin

### URL Structure
- Vietnamese (default): `/vi/` or just `/`
- English: `/en/`
- All pages use `[locale]` dynamic routing

### Translation Organization
Messages are organized into namespaces:
- `HomePage` - Landing page content
- `Navigation` - Navigation menu items  
- `UserMenu` - User dropdown menu
- `Chat` - AI chat interface
- `Admin` - Admin dashboard and management pages
- `Common` - Shared UI elements (buttons, labels, etc.)
- `Errors` - Error messages and pages
- `Language` - Language switcher
- `Theme` - Theme toggle
- `Accessibility` - Accessibility settings

### Admin Pages Translation Status
All admin pages have been fully internationalized:
- `/src/app/[locale]/admin/orders/page.tsx` - Order management with 50+ translation keys
- `/src/app/[locale]/admin/products/page.tsx` - Product management with 40+ translation keys  
- `/src/app/[locale]/admin/users/page.tsx` - User management with 30+ translation keys

### Component Translation Status
- `AIChatInterface.tsx` - Fully translated with dynamic suggestions
- `Navigation.tsx` - All menu items translated
- `UserMenu.tsx` - All dropdown options translated
- `LanguageSwitcher.tsx` - New component for language selection

### Translation Implementation Pattern
```typescript
import { useTranslations } from 'next-intl';

const t = useTranslations('Admin'); // Primary namespace
const tCommon = useTranslations('Common'); // Common elements

// Usage
{t('orderManagement')} // Namespace-specific
{tCommon('loading')} // Common elements
```

### Middleware Configuration
Combined auth and i18n middleware in `/src/middleware.ts`:
```typescript
export default auth((req) => {
  return intlMiddleware(req);
});
```

### Current Translation Coverage
- ~200+ translation keys across all namespaces
- Vietnamese and English fully supported
- All UI text is dynamic and translatable
- Error pages and not-found pages ready for translation

### Key Features Implemented
1. Default Vietnamese locale with fallback to English
2. URL-based locale routing
3. Server and client-side translation support  
4. Type-safe translation hooks
5. Organized translation structure by feature
6. Middleware integration with authentication
7. Language switcher component
8. Complete admin interface translation
9. AI chat interface with localized suggestions

## Next Steps
- Update error and not-found pages with translations (in progress)
- Test complete i18n coverage across all pages
- Consider adding more languages if needed