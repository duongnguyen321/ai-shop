'use client';

import {useLocale} from 'next-intl';
import {usePathname, useRouter} from '@/i18n/navigation';
import {Button, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem} from '@heroui/react';
import {Language} from '@mui/icons-material';

const locales = [
  { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'en', name: 'English', flag: '🇺🇸' }
] as const;

export default function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const currentLocale = locales.find(l => l.code === locale);

  const handleLocaleChange = (newLocale: string) => {
    router.push(pathname, {locale: newLocale});
  };

  return (
    <Dropdown>
      <DropdownTrigger>
        <Button 
          variant="light" 
          size="sm" 
          className="min-w-unit-16 gap-2 text-foreground hover:text-primary-600 dark:hover:text-primary-400"
        >
          <Language className="text-lg" />
          <span className="hidden sm:inline">{currentLocale?.flag}</span>
        </Button>
      </DropdownTrigger>
      <DropdownMenu 
        aria-label="Language selection"
        selectedKeys={[locale]}
        onAction={(key) => handleLocaleChange(key as string)}
      >
        {locales.map((lang) => (
          <DropdownItem 
            key={lang.code}
            className="flex items-center gap-2"
          >
            <span>{lang.flag}</span>
            <span>{lang.name}</span>
          </DropdownItem>
        ))}
      </DropdownMenu>
    </Dropdown>
  );
}