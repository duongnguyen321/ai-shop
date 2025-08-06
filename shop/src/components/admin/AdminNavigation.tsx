'use client';

import {
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  Button,
  Chip,
} from '@heroui/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import {
  Dashboard,
  People,
  Inventory,
  ShoppingCart,
  Store,
  ExitToApp,
} from '@mui/icons-material';
import ThemeToggle from '../ThemeToggle';
import cn from '@/utils/tailwind';

interface AdminNavigationProps {
  userRole: string;
}

export default function AdminNavigation({ userRole }: AdminNavigationProps) {
  const pathname = usePathname();

  const navItems = [
    {
      href: '/admin/users',
      label: 'Users',
      icon: People,
      adminOnly: false,
    },
    {
      href: '/admin/products',
      label: 'Products',
      icon: Inventory,
      adminOnly: false,
    },
    {
      href: '/admin/orders',
      label: 'Orders',
      icon: ShoppingCart,
      adminOnly: false,
    },
  ];

  return (
    <Navbar
      isBordered
      maxWidth="full"
      classNames={{
        base: 'bg-background/90 backdrop-blur-md border-divider shadow-lg',
        wrapper: 'px-4 sm:px-6',
        content: 'theme-transition',
      }}
    >
      <NavbarBrand>
        <Link
          href="/admin"
          className="flex items-center gap-2 font-bold text-foreground hover:text-primary-600 dark:hover:text-primary-400 theme-transition"
        >
          <Dashboard className="text-2xl text-primary-600 dark:text-primary-400" />
          <span className="bg-gradient-to-r from-primary-600 via-secondary-500 to-primary-600 bg-clip-text text-transparent">
            Admin Dashboard
          </span>
        </Link>
      </NavbarBrand>

      <NavbarContent className="hidden sm:flex gap-6" justify="center">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <NavbarItem key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-lg font-medium transition-all duration-300',
                  isActive
                    ? 'text-primary-600 dark:text-primary-400 bg-primary-100 dark:bg-primary-900/30 scale-105 shadow-lg shadow-primary-500/20'
                    : 'text-foreground/80 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-content2 hover:scale-105'
                )}
              >
                <Icon className="text-lg" />
                {item.label}
              </Link>
            </NavbarItem>
          );
        })}
      </NavbarContent>

      <NavbarContent justify="end" className="gap-3">
        <NavbarItem>
          <ThemeToggle size="sm" />
        </NavbarItem>
        <NavbarItem>
          <Chip
            color={userRole === 'superadmin' ? 'secondary' : 'primary'}
            variant="flat"
            className="text-xs font-semibold px-3 py-1"
            startContent={userRole === 'superadmin' ? '👑' : '🔧'}
          >
            {userRole === 'superadmin' ? 'Super Admin' : 'Admin'}
          </Chip>
        </NavbarItem>
        <NavbarItem>
          <Button
            as={Link}
            href="/"
            variant="ghost"
            className="hover-lift text-foreground hover:text-primary-600 dark:hover:text-primary-400"
            startContent={<Store className="text-lg" />}
          >
            <span className="hidden sm:inline">Back to Shop</span>
          </Button>
        </NavbarItem>
        <NavbarItem>
          <Button
            color="danger"
            variant="light"
            className="hover-lift"
            onPress={() => signOut({ callbackUrl: '/' })}
            startContent={<ExitToApp className="text-lg" />}
          >
            <span className="hidden sm:inline">Sign Out</span>
          </Button>
        </NavbarItem>
      </NavbarContent>
    </Navbar>
  );
}
