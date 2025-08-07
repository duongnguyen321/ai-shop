'use client';

import {useTranslations} from 'next-intl';
import AIChatInterface from '@/components/AIChatInterface';
import Text from '@/components/Text';
import { Card, CardBody } from '@heroui/react';
import { AutoAwesome, ShoppingBag, Security, Speed } from '@mui/icons-material';

export default function HomePage() {
  const t = useTranslations('HomePage');
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-background to-secondary-50 dark:from-primary-950/20 dark:via-background dark:to-secondary-950/20 flex flex-col theme-transition">
      {/* Hero Section */}
      <header className="py-12 text-center px-4">
        <div className="max-w-4xl mx-auto">
          <Text as="h1" className="text-4xl md:text-6xl font-bold mb-6 vibrant-accent">
            {t('title')}
          </Text>
          <Text as="p" className="text-foreground/80 text-xl md:text-2xl mb-8 leading-relaxed">
            {t('welcome')}
          </Text>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <Card className="hover-lift glass">
              <CardBody className="text-center p-6">
                <AutoAwesome className="text-4xl text-primary-500 mx-auto mb-4" />
                <Text as="h3" className="text-lg font-semibold text-foreground mb-2">
                  {t('aiPowered')}
                </Text>
                <Text as="p" className="text-foreground/70">
                  {t('aiPoweredDesc')}
                </Text>
              </CardBody>
            </Card>

            <Card className="hover-lift glass">
              <CardBody className="text-center p-6">
                <ShoppingBag className="text-4xl text-secondary-500 mx-auto mb-4" />
                <Text as="h3" className="text-lg font-semibold text-foreground mb-2">
                  {t('easyShopping')}
                </Text>
                <Text as="p" className="text-foreground/70">
                  {t('easyShoppingDesc')}
                </Text>
              </CardBody>
            </Card>

            <Card className="hover-lift glass">
              <CardBody className="text-center p-6">
                <Security className="text-4xl text-success-500 mx-auto mb-4" />
                <Text as="h3" className="text-lg font-semibold text-foreground mb-2">
                  {t('secureFast')}
                </Text>
                <Text as="p" className="text-foreground/70">
                  {t('secureFastDesc')}
                </Text>
              </CardBody>
            </Card>
          </div>
        </div>
      </header>

      {/* Main Chat Interface */}
      <main className="flex-1 flex items-start justify-center px-4 pb-12">
        <div className="w-full max-w-6xl">
          <Card className="glass shadow-2xl shadow-primary-500/10 border border-primary-200/50 dark:border-primary-800/50">
            <CardBody className="p-2">
              <AIChatInterface />
            </CardBody>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 text-center border-t border-divider bg-content1/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center justify-center gap-2 text-foreground/60 mb-4">
            <Security className="text-lg text-success-500" />
            <span className="text-sm md:text-base">
              {t('footerText')}
            </span>
            <Speed className="text-lg text-warning-500" />
          </div>
          <p className="text-xs text-foreground/40">
            {t('footerSubtext')}
          </p>
        </div>
      </footer>
    </div>
  );
}
