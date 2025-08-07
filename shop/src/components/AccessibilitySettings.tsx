'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Switch,
  Card,
  CardBody,
  Divider,
  useDisclosure,
} from '@heroui/react';
import { Accessibility, Settings } from '@mui/icons-material';
import { useAccessibility } from './AccessibilityProvider';
import Text from './Text';

interface AccessibilitySettingsProps {
  trigger?: React.ReactNode;
}

export default function AccessibilitySettings({
  trigger,
}: AccessibilitySettingsProps) {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const { settings, updateSetting, resetSettings } = useAccessibility();
  const t = useTranslations('Accessibility');
  const tCommon = useTranslations('Common');

  const settingsConfig = [
    {
      key: 'reducedMotion' as const,
      title: t('reducedMotion'),
      description: t('reducedMotionDesc'),
      icon: '🎯',
    },
    {
      key: 'highContrast' as const,
      title: t('highContrast'),
      description: t('highContrastDesc'),
      icon: '🔍',
    },
    {
      key: 'largeText' as const,
      title: t('largeText'),
      description: t('largeTextDesc'),
      icon: '📝',
    },
    {
      key: 'focusVisible' as const,
      title: t('enhancedFocus'),
      description: t('enhancedFocusDesc'),
      icon: '🎯',
    },
    {
      key: 'announcements' as const,
      title: t('screenReaderAnnouncements'),
      description: t('screenReaderAnnouncementsDesc'),
      icon: '🔊',
    },
  ];

  const handleReset = () => {
    resetSettings();
  };

  return (
    <>
      {trigger ? (
        <div onClick={onOpen} className="cursor-pointer">
          {trigger}
        </div>
      ) : (
        <Button
          isIconOnly
          variant="ghost"
          onPress={onOpen}
          className="hover-lift"
          aria-label={t('openAccessibilitySettings')}
        >
          <Accessibility className="text-xl" />
        </Button>
      )}

      <Modal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        size="2xl"
        scrollBehavior="inside"
        classNames={{
          base: 'theme-transition',
          backdrop: 'backdrop-blur-sm',
          header: 'border-b border-divider',
          footer: 'border-t border-divider',
        }}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex gap-3 items-center">
                <Accessibility className="text-2xl text-primary-600 dark:text-primary-400" />
                <div>
                  <Text as="h2" className="text-xl font-bold text-foreground">
                    {t('settings')}
                  </Text>
                  <p className="text-sm text-foreground/60 font-normal">
                    {t('customizeExperience')}
                  </p>
                </div>
              </ModalHeader>

              <ModalBody className="gap-4 py-6">
                {settingsConfig.map((config, index) => (
                  <Card
                    key={config.key}
                    className="theme-transition hover-lift h-fit overflow-visible"
                  >
                    <CardBody className="p-4 ">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1">
                          <span
                            className="text-2xl"
                            role="img"
                            aria-hidden="true"
                          >
                            {config.icon}
                          </span>
                          <div className="flex-1">
                            <h3 className="text-base font-semibold text-foreground mb-1">
                              {config.title}
                            </h3>
                            <p className="text-sm text-foreground/70 leading-relaxed">
                              {config.description}
                            </p>
                          </div>
                        </div>
                        <Switch
                          isSelected={settings[config.key]}
                          onValueChange={(value) =>
                            updateSetting(config.key, value)
                          }
                          color="primary"
                          size="lg"
                          classNames={{
                            base: 'theme-transition',
                            wrapper: 'theme-transition',
                          }}
                          aria-label={`${t('toggle')} ${config.title}`}
                        />
                      </div>
                    </CardBody>
                    {index < settingsConfig.length - 1 && <Divider />}
                  </Card>
                ))}

                <Divider className="my-4" />

                <Card className="theme-transition h-fit overflow-visible">
                  <CardBody className="p-4 text-center h-fit overflow-visible">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Settings className="text-lg text-foreground/60" />
                      <span className="text-sm font-medium text-foreground/80">
                        {t('systemPreferencesDetected')}
                      </span>
                    </div>
                    <p className="text-xs text-foreground/60 mb-3">
                      {t('systemPreferencesDesc')}
                    </p>
                    <Button
                      size="sm"
                      variant="ghost"
                      onPress={handleReset}
                      className="hover-lift text-foreground hover:text-primary-600 dark:hover:text-primary-400"
                    >
                      {t('resetToSystemDefaults')}
                    </Button>
                  </CardBody>
                </Card>
              </ModalBody>

              <ModalFooter>
                <Button
                  variant="ghost"
                  onPress={onClose}
                  className="hover-lift"
                >
                  {tCommon('close')}
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}
