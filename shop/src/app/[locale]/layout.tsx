import clsx from 'clsx';
import '@/styles/globals.scss';
import '@/styles/dracula.css';

import type { Metadata } from 'next';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import Providers from '@/components/Providers';
import getMetadata from '@/configs/site.config';
import { fontSans } from '@/configs/font.config';
import Navigation from '@/components/Navigation';

export async function generateMetadata(): Promise<Metadata> {
  const metadata = await getMetadata('Global Shop - AI-Powered Shopping');
  return metadata;
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // Ensure that the incoming `locale` is valid
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Enable static rendering
  setRequestLocale(locale);

  return (
    <html lang={locale} suppressHydrationWarning>
      <body
        className={clsx(
          'min-h-screen font-sans antialiased',
          'bg-background text-foreground',
          'transition-colors ease-in-out',
          fontSans.className
        )}
      >
        <NextIntlClientProvider>
          <Providers>
            <div className="relative flex min-h-screen flex-col">
              <Navigation />
              <main id="main-content" className="flex-1" role="main">
                {children}
              </main>
            </div>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
