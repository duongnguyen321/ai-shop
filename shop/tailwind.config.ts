import { heroui } from '@heroui/react';
import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}',
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      animation: {
        'fade-in-out': 'fade-in-out 1.5s infinite',
        gradient: 'gradient 3s ease infinite',
        float: 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
      keyframes: {
        'fade-in-out': {
          '0%': { opacity: '0' },
          '50%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        gradient: {
          '0%, 100%': {
            'background-size': '200% 200%',
            'background-position': 'left center',
          },
          '50%': {
            'background-size': '200% 200%',
            'background-position': 'right center',
          },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      screens: {
        print: { raw: 'print' },
      },
    },
  },
  darkMode: 'class',
  plugins: [
    heroui({
      addCommonColors: true,
      prefix: 'shop',
      themes: {
        light: {
          layout: {
            fontSize: {
              tiny: '0.75rem',
              small: '0.875rem',
              medium: '1rem',
              large: '1.125rem',
            },
            lineHeight: {
              tiny: '1rem',
              small: '1.25rem',
              medium: '1.5rem',
              large: '1.75rem',
            },
            radius: {
              small: '0.5rem',
              medium: '0.75rem',
              large: '1rem',
            },
          },
          colors: {
            // Base colors with vibrant accents
            background: '#ffffff',
            foreground: '#11181c',
            content1: '#ffffff',
            content2: '#f4f4f5',
            content3: '#e4e4e7',
            content4: '#d4d4d8',

            // Primary - Vibrant Purple
            primary: {
              50: '#f3f1ff',
              100: '#ebe5ff',
              200: '#d9ceff',
              300: '#bea6ff',
              400: '#9f75ff',
              500: '#843dff',
              600: '#7c3aed',
              700: '#6d28d9',
              800: '#5b21b6',
              900: '#4c1d95',
              DEFAULT: '#7c3aed',
              foreground: '#ffffff',
            },

            // Secondary - Vibrant Pink/Rose
            secondary: {
              50: '#fdf2f8',
              100: '#fce7f3',
              200: '#fbcfe8',
              300: '#f9a8d4',
              400: '#f472b6',
              500: '#ec4899',
              600: '#db2777',
              700: '#be185d',
              800: '#9d174d',
              900: '#831843',
              DEFAULT: '#ec4899',
              foreground: '#ffffff',
            },

            // Success - Vibrant Green
            success: {
              50: '#f0fdf4',
              100: '#dcfce7',
              200: '#bbf7d0',
              300: '#86efac',
              400: '#4ade80',
              500: '#22c55e',
              600: '#16a34a',
              700: '#15803d',
              800: '#166534',
              900: '#14532d',
              DEFAULT: '#22c55e',
              foreground: '#ffffff',
            },

            // Warning - Vibrant Orange/Amber
            warning: {
              50: '#fffbeb',
              100: '#fef3c7',
              200: '#fde68a',
              300: '#fcd34d',
              400: '#fbbf24',
              500: '#f59e0b',
              600: '#d97706',
              700: '#b45309',
              800: '#92400e',
              900: '#78350f',
              DEFAULT: '#f59e0b',
              foreground: '#ffffff',
            },

            // Danger - Vibrant Red
            danger: {
              50: '#fef2f2',
              100: '#fee2e2',
              200: '#fecaca',
              300: '#fca5a5',
              400: '#f87171',
              500: '#ef4444',
              600: '#dc2626',
              700: '#b91c1c',
              800: '#991b1b',
              900: '#7f1d1d',
              DEFAULT: '#ef4444',
              foreground: '#ffffff',
            },

            // Focus color
            focus: '#7c3aed',

            // Overlays
            overlay: 'rgba(0, 0, 0, 0.5)',
            divider: 'rgba(17, 24, 28, 0.15)',
          },
        },
        dark: {
          layout: {
            fontSize: {
              tiny: '0.75rem',
              small: '0.875rem',
              medium: '1rem',
              large: '1.125rem',
            },
            lineHeight: {
              tiny: '1rem',
              small: '1.25rem',
              medium: '1.5rem',
              large: '1.75rem',
            },
            radius: {
              small: '0.5rem',
              medium: '0.75rem',
              large: '1rem',
            },
          },
          colors: {
            // Dark base colors
            background: '#0a0a0a',
            foreground: '#f4f4f5',
            content1: '#18181b',
            content2: '#27272a',
            content3: '#3f3f46',
            content4: '#52525b',

            // Primary - Bright Purple (enhanced for dark mode)
            primary: {
              50: '#faf5ff',
              100: '#f3e8ff',
              200: '#e9d5ff',
              300: '#d8b4fe',
              400: '#c084fc',
              500: '#a855f7',
              600: '#9333ea',
              700: '#7c3aed',
              800: '#6b21b8',
              900: '#581c87',
              DEFAULT: '#a855f7',
              foreground: '#ffffff',
            },

            // Secondary - Bright Pink (enhanced for dark mode)
            secondary: {
              50: '#fdf2f8',
              100: '#fce7f3',
              200: '#fbcfe8',
              300: '#f9a8d4',
              400: '#f472b6',
              500: '#ec4899',
              600: '#db2777',
              700: '#be185d',
              800: '#9d174d',
              900: '#831843',
              DEFAULT: '#f472b6',
              foreground: '#ffffff',
            },

            // Success - Bright Green
            success: {
              50: '#f0fdf4',
              100: '#dcfce7',
              200: '#bbf7d0',
              300: '#86efac',
              400: '#4ade80',
              500: '#22c55e',
              600: '#16a34a',
              700: '#15803d',
              800: '#166534',
              900: '#14532d',
              DEFAULT: '#4ade80',
              foreground: '#000000',
            },

            // Warning - Bright Amber
            warning: {
              50: '#fffbeb',
              100: '#fef3c7',
              200: '#fde68a',
              300: '#fcd34d',
              400: '#fbbf24',
              500: '#f59e0b',
              600: '#d97706',
              700: '#b45309',
              800: '#92400e',
              900: '#78350f',
              DEFAULT: '#fbbf24',
              foreground: '#000000',
            },

            // Danger - Bright Red
            danger: {
              50: '#fef2f2',
              100: '#fee2e2',
              200: '#fecaca',
              300: '#fca5a5',
              400: '#f87171',
              500: '#ef4444',
              600: '#dc2626',
              700: '#b91c1c',
              800: '#991b1b',
              900: '#7f1d1d',
              DEFAULT: '#f87171',
              foreground: '#ffffff',
            },

            // Focus color
            focus: '#a855f7',

            // Overlays
            overlay: 'rgba(0, 0, 0, 0.7)',
            divider: 'rgba(255, 255, 255, 0.15)',
          },
        },
        // Custom vibrant theme
        vibrant: {
          extend: 'light',
          colors: {
            background: '#f8fafc',
            primary: {
              DEFAULT: '#ff6b6b',
              foreground: '#ffffff',
            },
            secondary: {
              DEFAULT: '#4ecdc4',
              foreground: '#ffffff',
            },
            success: {
              DEFAULT: '#45b7d1',
              foreground: '#ffffff',
            },
            warning: {
              DEFAULT: '#f9ca24',
              foreground: '#000000',
            },
            danger: {
              DEFAULT: '#f0932b',
              foreground: '#ffffff',
            },
          },
        },
      },
    }),
  ],
};
export default config;
