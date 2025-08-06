import clsx from 'clsx';
import '@/styles/globals.scss';
import '@/styles/dracula.css';

import type { Metadata } from 'next';
import Providers from '@/components/Providers';
import getMetadata from '@/configs/site.config';
import { fontSans } from '@/configs/font.config';
import Navigation from '@/components/Navigation';

export async function generateMetadata(): Promise<Metadata> {
  const metadata = await getMetadata('Global Shop - AI-Powered Shopping');
  return metadata;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={clsx(
        'min-h-screen font-sans antialiased',
        'bg-background text-foreground',
        'transition-colors duration-300 ease-in-out',
        fontSans.className
      )}>
        <Providers>
          <div className="relative flex min-h-screen flex-col">
            <Navigation />
            <main id="main-content" className="flex-1" role="main">
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
