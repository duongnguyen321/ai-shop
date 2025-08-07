'use client';

import * as React from 'react';
import { HeroUIProvider, ToastProvider } from '@heroui/react';
import { useRouter } from 'next/navigation';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { ThemeProviderProps } from 'next-themes/dist/types';
import { SessionProvider } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import AccessibilityProvider from './AccessibilityProvider';

export interface ProvidersProps {
  children: React.ReactNode;
  themeProps?: ThemeProviderProps;
}

export default function Providers({ children, themeProps }: ProvidersProps) {
  const router = useRouter();
  const t = useTranslations('Providers');

  // Default theme configuration with system detection and smooth transitions
  const defaultThemeProps: ThemeProviderProps = {
    attribute: 'class',
    defaultTheme: 'system',
    enableSystem: true,
    enableColorScheme: true,
    themes: ['light', 'dark', 'vibrant'],
    storageKey: 'global-shop-theme',
    disableTransitionOnChange: false,
    ...themeProps,
  };

  return (
    <SessionProvider>
      <NextThemesProvider {...defaultThemeProps}>
        <AccessibilityProvider>
          <HeroUIProvider
            navigate={router.push}
            // Enable smooth theme transitions with accessibility considerations
            className="transition-colors ease-in-out"
          >
            <ToastProvider />
            <div className="min-h-screen transition-colors ease-in-out bg-background text-foreground">
              {/* Skip to main content link for screen readers */}
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary-600 text-white px-4 py-2 rounded-lg z-50 focus-ring"
              >
                {t('skipToMainContent')}
              </a>
              {children}
            </div>
          </HeroUIProvider>
        </AccessibilityProvider>
      </NextThemesProvider>
    </SessionProvider>
  );
}
