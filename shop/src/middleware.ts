import createMiddleware from 'next-intl/middleware';
import { auth } from '../auth';
import {routing} from './i18n/routing';

// Create the i18n middleware
const intlMiddleware = createMiddleware(routing);

export default auth((req) => {
  // Run i18n middleware for all requests
  return intlMiddleware(req);
});

export const config = {
  // Match all pathnames except for
  // - … if they start with `/api`, `/_next` or `/_vercel`  
  // - … the ones containing a dot (e.g. `favicon.ico`)
  matcher: '/((?!api|_next|_vercel|.*\\..*).*)'
};
