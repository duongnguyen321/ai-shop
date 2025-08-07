'use client';

import { useSession, signOut } from 'next-auth/react';
import {useTranslations} from 'next-intl';
import { 
  Dropdown, 
  DropdownTrigger, 
  DropdownMenu, 
  DropdownItem, 
  Button,
  User
} from '@heroui/react';
import {Link} from '@/i18n/navigation';
import { useRouter } from '@/i18n/navigation';
import Text from './Text';

export default function UserMenu() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const t = useTranslations('UserMenu');
  const tCommon = useTranslations('Common');

  if (status === 'loading') {
    return <div>{tCommon('loading')}</div>;
  }

  if (!session) {
    return (
      <div className="flex gap-2">
        <Button as={Link} href="/auth/signin" variant="ghost">
          {t('signIn')}
        </Button>
        <Button as={Link} href="/auth/signup" color="primary">
          {t('signUp')}
        </Button>
      </div>
    );
  }

  return (
    <Dropdown placement="bottom-end">
      <DropdownTrigger>
        <User
          as="button"
          avatarProps={{
            isBordered: true,
            src: session.user?.image || undefined,
          }}
          className="transition-transform"
          description={session.user?.email}
          name={session.user?.name}
        />
      </DropdownTrigger>
      <DropdownMenu aria-label="User menu actions" variant="flat">
        <DropdownItem key="profile" className="h-14 gap-2">
          <Text as="p" className="font-bold">{t('signedInAs')}</Text>
          <p className="font-bold">{session.user?.email}</p>
        </DropdownItem>
        <DropdownItem key="settings">
          {t('settings')}
        </DropdownItem>
        <DropdownItem key="dashboard" onPress={() => router.push('/dashboard')}>
          {t('dashboard')}
        </DropdownItem>
        <DropdownItem key="analytics">
          {t('analytics')}
        </DropdownItem>
        <DropdownItem key="system">
          {t('system')}
        </DropdownItem>
        <DropdownItem key="configurations">
          {t('configurations')}
        </DropdownItem>
        <DropdownItem key="help_and_feedback">
          {t('helpFeedback')}
        </DropdownItem>
        <DropdownItem 
          key="logout" 
          color="danger"
          onPress={() => signOut({ callbackUrl: '/' })}
        >
          {t('signOut')}
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  );
}