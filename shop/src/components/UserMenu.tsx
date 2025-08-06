'use client';

import { useSession, signOut } from 'next-auth/react';
import { 
  Dropdown, 
  DropdownTrigger, 
  DropdownMenu, 
  DropdownItem, 
  Button,
  User
} from '@heroui/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function UserMenu() {
  const { data: session, status } = useSession();
  const router = useRouter();

  if (status === 'loading') {
    return <div>Loading...</div>;
  }

  if (!session) {
    return (
      <div className="flex gap-2">
        <Button as={Link} href="/auth/signin" variant="ghost">
          Sign In
        </Button>
        <Button as={Link} href="/auth/signup" color="primary">
          Sign Up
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
          <p className="font-bold">Signed in as</p>
          <p className="font-bold">{session.user?.email}</p>
        </DropdownItem>
        <DropdownItem key="settings">
          My Settings
        </DropdownItem>
        <DropdownItem key="dashboard" onPress={() => router.push('/dashboard')}>
          Dashboard
        </DropdownItem>
        <DropdownItem key="analytics">
          Analytics
        </DropdownItem>
        <DropdownItem key="system">
          System
        </DropdownItem>
        <DropdownItem key="configurations">
          Configurations
        </DropdownItem>
        <DropdownItem key="help_and_feedback">
          Help & Feedback
        </DropdownItem>
        <DropdownItem 
          key="logout" 
          color="danger"
          onPress={() => signOut({ callbackUrl: '/' })}
        >
          Sign Out
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  );
}