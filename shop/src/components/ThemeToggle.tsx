'use client';

import { FC } from 'react';
import { VisuallyHidden } from '@react-aria/visually-hidden';
import { SwitchProps, useSwitch, Button } from "@heroui/react";
import { useTheme } from 'next-themes';
import { useIsSSR } from '@react-aria/ssr';
import clsx from 'clsx';
import { DarkMode, LightMode } from '@mui/icons-material';

export interface ThemeSwitchProps {
  className?: string;
  classNames?: SwitchProps['classNames'];
}

export const ThemeSwitch: FC<ThemeSwitchProps> = ({
  className,
  classNames,
}) => {
  const { theme, setTheme } = useTheme();
  const isSSR = useIsSSR();

  const onChange = () => {
    theme === 'light' ? setTheme('dark') : setTheme('light');
  };

  const {
    Component,
    slots,
    isSelected,
    getBaseProps,
    getInputProps,
    getWrapperProps,
  } = useSwitch({
    isSelected: theme === 'light' || isSSR,
    'aria-label': `Switch to ${
      theme === 'light' || isSSR ? 'dark' : 'light'
    } mode`,
    onChange,
  });

  return (
    <Component
      {...getBaseProps({
        className: clsx(
          'px-px transition-all duration-300 hover:opacity-80 cursor-pointer',
          className,
          classNames?.base
        ),
      })}
    >
      <VisuallyHidden>
        <input {...getInputProps()} />
      </VisuallyHidden>
      <div
        {...getWrapperProps()}
        className={slots.wrapper({
          class: clsx(
            [
              'w-auto h-auto',
              'bg-transparent',
              'rounded-lg',
              'flex items-center justify-center',
              'group-data-[selected=true]:bg-transparent',
              '!text-default-500',
              'pt-px',
              'px-0',
              'mx-0',
              'transition-all duration-300 ease-in-out',
            ],
            classNames?.wrapper
          ),
        })}
      >
        {!isSelected || isSSR ? <LightMode /> : <DarkMode />}
      </div>
    </Component>
  );
};

// Modern Theme Toggle Button Component
export interface ThemeToggleProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const ThemeToggle: FC<ThemeToggleProps> = ({ 
  className, 
  size = 'md' 
}) => {
  const { theme, setTheme } = useTheme();
  const isSSR = useIsSSR();

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  if (isSSR) {
    return (
      <Button
        isIconOnly
        size={size}
        variant="ghost"
        className={clsx('animate-pulse', className)}
        disabled
      >
        <LightMode className="text-xl" />
      </Button>
    );
  }

  return (
    <Button
      isIconOnly
      size={size}
      variant="ghost"
      onPress={toggleTheme}
      className={clsx(
        'transition-all duration-300 ease-in-out',
        'hover:scale-110 hover:bg-gradient-to-r',
        theme === 'light' 
          ? 'hover:from-purple-100 hover:to-pink-100' 
          : 'hover:from-purple-900/20 hover:to-pink-900/20',
        className
      )}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? (
        <DarkMode className="text-xl text-purple-600 dark:text-purple-400" />
      ) : (
        <LightMode className="text-xl text-amber-500" />
      )}
    </Button>
  );
};

// Export both components, with ThemeToggle as default
export default ThemeToggle;
