'use client';

import {
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  Link as HeroLink,
} from '@heroui/react';
import Link from 'next/link';
import UserMenu from './UserMenu';
import ThemeToggle from './ThemeToggle';
import AccessibilitySettings from './AccessibilitySettings';
import { Store, ShoppingCart, AutoAwesome } from '@mui/icons-material';

export default function Navigation() {
  return (
    <Navbar
      isBordered
      maxWidth="full"
      classNames={{
        base: 'bg-background/70 backdrop-blur-md border-divider',
        wrapper: 'px-4 sm:px-6',
        brand: 'hover-lift',
        content: 'theme-transition',
      }}
    >
      <NavbarBrand>
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-foreground hover:text-primary-600 dark:hover:text-primary-400 theme-transition"
        >
          <Store className="text-2xl text-primary-600 dark:text-primary-400" />
          <span className="bg-gradient-to-r from-primary-600 via-secondary-500 to-primary-600 bg-clip-text text-transparent">
            Global Shop
          </span>
        </Link>
      </NavbarBrand>

      <NavbarContent className="hidden sm:flex gap-6" justify="center">
        <NavbarItem>
          <HeroLink
            as={Link}
            href="/"
            className="flex items-center gap-2 text-foreground hover:text-primary-600 dark:hover:text-primary-400 theme-transition font-medium"
          >
            <AutoAwesome className="text-lg" />
            AI Shopping
          </HeroLink>
        </NavbarItem>
        <NavbarItem>
          <HeroLink
            as={Link}
            href="/admin/orders"
            className="flex items-center gap-2 text-foreground hover:text-secondary-600 dark:hover:text-secondary-400 theme-transition font-medium"
          >
            <ShoppingCart className="text-lg" />
            Admin
          </HeroLink>
        </NavbarItem>
      </NavbarContent>

      <NavbarContent justify="end" className="gap-2">
        <NavbarItem>
          <AccessibilitySettings />
        </NavbarItem>
        <NavbarItem>
          <ThemeToggle size="sm" />
        </NavbarItem>
        <NavbarItem>
          <UserMenu />
        </NavbarItem>
      </NavbarContent>
    </Navbar>
  );
}
