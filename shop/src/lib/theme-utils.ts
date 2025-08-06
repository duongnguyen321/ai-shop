/**
 * Theme utility functions for Global Shop
 * Provides helper functions for theme management, accessibility, and color manipulation
 */

import { useTheme } from 'next-themes';

export interface ThemeColors {
  primary: string;
  secondary: string;
  success: string;
  warning: string;
  danger: string;
  background: string;
  foreground: string;
}

/**
 * Custom hook for theme management with additional utilities
 */
export const useEnhancedTheme = () => {
  const { theme, setTheme, resolvedTheme, themes } = useTheme();

  const cycleTheme = () => {
    const availableThemes = themes || ['light', 'dark'];
    const currentIndex = availableThemes.indexOf(theme || 'light');
    const nextIndex = (currentIndex + 1) % availableThemes.length;
    setTheme(availableThemes[nextIndex]);
  };

  const isLight = resolvedTheme === 'light';
  const isDark = resolvedTheme === 'dark';
  const isVibrant = resolvedTheme === 'vibrant';

  return {
    theme,
    setTheme,
    resolvedTheme,
    themes,
    cycleTheme,
    isLight,
    isDark,
    isVibrant,
  };
};

/**
 * Get contrast ratio between two colors (simplified)
 * @param color1 - First color in hex format
 * @param color2 - Second color in hex format
 * @returns Approximate contrast ratio
 */
export const getContrastRatio = (color1: string, color2: string): number => {
  // Simplified contrast calculation - in production, use a proper color library
  const getLuminance = (hex: string) => {
    const rgb = parseInt(hex.slice(1), 16);
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = (rgb >> 0) & 0xff;
    return 0.299 * r + 0.587 * g + 0.114 * b;
  };

  const lum1 = getLuminance(color1);
  const lum2 = getLuminance(color2);
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);

  return (lighter + 0.05) / (darker + 0.05);
};

/**
 * Check if a color combination meets WCAG accessibility standards
 * @param foreground - Foreground color
 * @param background - Background color
 * @param level - WCAG level ('AA' or 'AAA')
 * @returns Whether the combination is accessible
 */
export const isAccessible = (
  foreground: string,
  background: string,
  level: 'AA' | 'AAA' = 'AA'
): boolean => {
  const ratio = getContrastRatio(foreground, background);
  return level === 'AA' ? ratio >= 4.5 : ratio >= 7;
};

/**
 * Get theme-appropriate CSS classes for common components
 */
export const getThemeClasses = (component: string) => {
  const baseClasses = 'transition-colors duration-300 ease-in-out';
  
  const componentClasses: Record<string, string> = {
    card: `${baseClasses} bg-content1 border border-divider shadow-lg hover:shadow-xl hover:shadow-primary-500/10`,
    button: `${baseClasses} focus-ring hover-lift`,
    input: `${baseClasses} bg-content2 border border-divider focus:border-primary-500`,
    modal: `${baseClasses} glass backdrop-blur-md`,
    dropdown: `${baseClasses} bg-content1 border border-divider shadow-xl`,
    tooltip: `${baseClasses} bg-content1 border border-divider text-foreground shadow-lg`,
  };

  return componentClasses[component] || baseClasses;
};

/**
 * Theme configuration for different components
 */
export const themeConfig = {
  transitions: {
    default: 'transition-all duration-300 ease-in-out',
    fast: 'transition-all duration-150 ease-in-out',
    slow: 'transition-all duration-500 ease-in-out',
  },
  shadows: {
    sm: 'shadow-sm shadow-primary-500/10',
    md: 'shadow-md shadow-primary-500/20',
    lg: 'shadow-lg shadow-primary-500/30',
    xl: 'shadow-xl shadow-primary-500/40',
  },
  gradients: {
    primary: 'bg-gradient-to-r from-primary-500 to-secondary-500',
    success: 'bg-gradient-to-r from-success-400 to-success-600',
    warning: 'bg-gradient-to-r from-warning-400 to-warning-600',
    danger: 'bg-gradient-to-r from-danger-400 to-danger-600',
    rainbow: 'bg-gradient-to-r from-primary-500 via-secondary-500 via-success-500 to-warning-500',
  },
  glass: {
    light: 'bg-white/70 backdrop-blur-md border border-white/20',
    dark: 'bg-black/70 backdrop-blur-md border border-white/10',
    colored: 'bg-primary-500/10 backdrop-blur-md border border-primary-500/20',
  },
};

/**
 * Predefined color combinations that meet accessibility standards
 */
export const accessibleCombinations = {
  light: {
    text: '#1a1a1a',
    textSecondary: '#4a4a4a',
    background: '#ffffff',
    surface: '#f8f9fa',
    primary: '#7c3aed',
    secondary: '#ec4899',
  },
  dark: {
    text: '#ffffff',
    textSecondary: '#a1a1aa',
    background: '#0a0a0a',
    surface: '#18181b',
    primary: '#a855f7',
    secondary: '#f472b6',
  },
};

/**
 * Generate theme-aware styles for dynamic content
 */
export const generateThemeStyles = (theme: 'light' | 'dark' | 'vibrant') => {
  const styles = {
    light: {
      '--bg-primary': 'rgb(255 255 255)',
      '--text-primary': 'rgb(26 26 26)',
      '--accent': 'rgb(124 58 237)',
    },
    dark: {
      '--bg-primary': 'rgb(10 10 10)',
      '--text-primary': 'rgb(255 255 255)',
      '--accent': 'rgb(168 85 247)',
    },
    vibrant: {
      '--bg-primary': 'linear-gradient(135deg, rgb(102 126 234) 0%, rgb(118 75 162) 100%)',
      '--text-primary': 'rgb(255 255 255)',
      '--accent': 'rgb(255 107 107)',
    },
  };

  return styles[theme] || styles.light;
};