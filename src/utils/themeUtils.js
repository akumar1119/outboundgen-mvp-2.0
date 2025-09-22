// src/utils/themeUtils.js
import { THEME_CONFIG } from '../context/ThemeContext.jsx';

// Common styling utilities using the theme configuration
export const themeUtils = {
  // Background color classes
  bg: {
    primary: 'bg-[#0E0E0E]',
    secondary: 'bg-[#1A1A1A]',
    tertiary: 'bg-[#252525]',
    quaternary: 'bg-[#2A2A2A]',
    card: 'bg-[#1A1A1A]',
    input: 'bg-[#1A1A1A]',
    modal: 'bg-[#1A1A1A]',
  },
  
  // Text color classes
  text: {
    primary: 'text-white',
    secondary: 'text-gray-200',
    tertiary: 'text-gray-400',
    quaternary: 'text-gray-500',
    placeholder: 'text-gray-400',
    muted: 'text-gray-400',
  },
  
  // Border color classes
  border: {
    primary: 'border-white/10',
    secondary: 'border-white/5',
    hover: 'border-white/20',
    focus: 'border-cyan-500',
    selected: 'border-cyan-500/50',
    default: 'border-white/10',
  },
  
  // Brand color classes
  brand: {
    cyan: {
      50: 'text-cyan-500',
      100: 'text-cyan-600',
      500: 'text-cyan-500',
      600: 'text-cyan-600',
      bg: 'bg-cyan-500',
      bgHover: 'bg-cyan-600',
      bgLight: 'bg-cyan-500/20',
      border: 'border-cyan-500',
      borderHover: 'border-cyan-500/50',
      ring: 'ring-cyan-500',
      ringLight: 'ring-cyan-500/40',
    },
    blue: {
      50: 'text-blue-500',
      100: 'text-blue-600',
      500: 'text-blue-500',
      600: 'text-blue-600',
      bg: 'bg-blue-500',
      bgHover: 'bg-blue-600',
      bgLight: 'bg-blue-500/20',
      border: 'border-blue-500',
      borderHover: 'border-blue-500/50',
      ring: 'ring-blue-500',
      ringLight: 'ring-blue-500/40',
    },
    gradient: {
      primary: 'bg-gradient-to-r from-cyan-500 to-blue-500',
      hover: 'bg-gradient-to-r from-cyan-600 to-blue-600',
      success: 'bg-gradient-to-r from-green-500 to-emerald-500',
      warning: 'bg-gradient-to-r from-yellow-500 to-orange-500',
      error: 'bg-gradient-to-r from-red-500 to-pink-500',
    },
  },
  
  // Status color classes
  status: {
    success: {
      text: 'text-green-500',
      bg: 'bg-green-500',
      bgLight: 'bg-green-500/20',
      border: 'border-green-500/50',
    },
    warning: {
      text: 'text-yellow-500',
      bg: 'bg-yellow-500',
      bgLight: 'bg-yellow-500/20',
      border: 'border-yellow-500/50',
    },
    error: {
      text: 'text-red-500',
      bg: 'bg-red-500',
      bgLight: 'bg-red-500/20',
      border: 'border-red-500/50',
    },
    info: {
      text: 'text-blue-500',
      bg: 'bg-blue-500',
      bgLight: 'bg-blue-500/20',
      border: 'border-blue-500/50',
    },
  },
  
  // Spacing classes
  spacing: {
    p: {
      1: 'p-1',
      2: 'p-2',
      3: 'p-3',
      4: 'p-4',
      6: 'p-6',
      8: 'p-8',
    },
    px: {
      1: 'px-1',
      2: 'px-2',
      3: 'px-3',
      4: 'px-4',
      6: 'px-6',
      8: 'px-8',
    },
    py: {
      1: 'py-1',
      2: 'py-2',
      3: 'py-3',
      4: 'py-4',
      6: 'py-6',
      8: 'py-8',
    },
    m: {
      1: 'm-1',
      2: 'm-2',
      3: 'm-3',
      4: 'm-4',
      6: 'm-6',
      8: 'm-8',
    },
    mx: {
      1: 'mx-1',
      2: 'mx-2',
      3: 'mx-3',
      4: 'mx-4',
      6: 'mx-6',
      8: 'mx-8',
    },
    my: {
      1: 'my-1',
      2: 'my-2',
      3: 'my-3',
      4: 'my-4',
      6: 'my-6',
      8: 'my-8',
    },
    gap: {
      1: 'gap-1',
      2: 'gap-2',
      3: 'gap-3',
      4: 'gap-4',
      6: 'gap-6',
      8: 'gap-8',
    },
  },
  
  // Border radius classes
  radius: {
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    '2xl': 'rounded-2xl',
    full: 'rounded-full',
  },
  
  // Shadow classes
  shadow: {
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
    xl: 'shadow-xl',
    '2xl': 'shadow-2xl',
    inner: 'shadow-inner',
    none: 'shadow-none',
  },
  
  // Typography classes
  typography: {
    size: {
      xs: 'text-xs',
      sm: 'text-sm',
      base: 'text-base',
      lg: 'text-lg',
      xl: 'text-xl',
      '2xl': 'text-2xl',
      '3xl': 'text-3xl',
      '4xl': 'text-4xl',
    },
    weight: {
      light: 'font-light',
      normal: 'font-normal',
      medium: 'font-medium',
      semibold: 'font-semibold',
      bold: 'font-bold',
      extrabold: 'font-extrabold',
    },
    leading: {
      tight: 'leading-tight',
      snug: 'leading-snug',
      normal: 'leading-normal',
      relaxed: 'leading-relaxed',
      loose: 'leading-loose',
    },
  },
  
  // Transition classes
  transition: {
    fast: 'transition-all duration-150',
    normal: 'transition-all duration-200',
    slow: 'transition-all duration-300',
    ease: 'ease-in-out',
  },
  
  // Interactive states
  interactive: {
    base: 'transition-all duration-200 ease-in-out',
    hover: 'hover:bg-white/5 hover:border-white/20',
    focus: 'focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500',
    active: 'active:scale-95',
    disabled: 'disabled:opacity-50 disabled:cursor-not-allowed',
  },
  
  // Component-specific styles
  components: {
    // Card styles
    card: {
      base: 'rounded-lg border bg-[#1A1A1A] text-white shadow-lg',
      header: 'flex flex-col space-y-1.5 p-6',
      title: 'text-lg font-semibold leading-none tracking-tight',
      description: 'text-sm text-gray-400',
      content: 'p-6 pt-0',
      footer: 'flex items-center p-6 pt-0',
    },
    
    // Button styles
    button: {
      base: 'inline-flex items-center justify-center rounded-md text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/40 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed',
      variants: {
        size: {
          sm: 'h-8 px-3 text-xs',
          md: 'h-9 px-4 py-2',
          lg: 'h-10 px-6 text-base',
          xl: 'h-11 px-8',
        },
        variant: {
          default: 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 shadow-lg hover:shadow-xl',
          ghost: 'hover:bg-[#2A2A2A] hover:text-white',
          outline: 'border border-white/10 bg-[#2A2A2A] hover:bg-[#3A3A3A] text-gray-300',
          link: 'text-cyan-500 hover:text-cyan-400 underline-offset-4 hover:underline',
        },
      },
    },
    
    // Input styles
    input: {
      base: 'flex h-9 w-full rounded-md border border-white/10 bg-[#1A1A1A] px-3 py-1 text-sm text-white placeholder:text-gray-400 shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500 disabled:cursor-not-allowed disabled:opacity-50',
    },
    
    // Badge styles
    badge: {
      base: 'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:ring-offset-2',
      variants: {
        variant: {
          default: 'border-transparent bg-cyan-500/20 text-cyan-300 border border-cyan-500/30',
          secondary: 'border-transparent bg-gray-500/20 text-gray-300 border border-gray-500/30',
          success: 'border-transparent bg-green-500/20 text-green-300 border border-green-500/30',
          warning: 'border-transparent bg-yellow-500/20 text-yellow-300 border border-yellow-500/30',
          error: 'border-transparent bg-red-500/20 text-red-300 border border-red-500/30',
        },
      },
    },
    
    // Dropdown/Select styles
    dropdown: {
      base: 'relative w-full',
      trigger: 'flex h-9 w-full items-center justify-between rounded-md border border-white/10 bg-[#1A1A1A] px-3 py-1 text-sm text-white placeholder:text-gray-400 shadow-sm transition-all duration-200 hover:border-white/20 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500',
      content: 'relative z-50 min-w-[8rem] overflow-hidden rounded-md border border-white/10 bg-[#1A1A1A] text-gray-200 shadow-lg',
      item: 'relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none hover:bg-[#2A2A2A] hover:text-white focus:bg-[#2A2A2A] focus:text-white data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
    },
    
    // Modal/Dialog styles
    modal: {
      overlay: 'fixed inset-0 z-50 bg-black/50 backdrop-blur-sm',
      content: 'fixed left-[50%] top-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border border-white/10 bg-[#1A1A1A] p-6 shadow-lg duration-200',
      header: 'flex flex-col space-y-1.5 text-center sm:text-left',
      title: 'text-lg font-semibold leading-none tracking-tight',
      description: 'text-sm text-gray-400',
      footer: 'flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2',
    },
    
    // Toast styles
    toast: {
      base: 'group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full',
      variants: {
        variant: {
          default: 'border bg-[#1A1A1A] text-white',
          success: 'border-green-500/50 bg-green-500 text-white',
          error: 'border-red-500/50 bg-red-500 text-white',
        },
      },
    },
  },
  
  // Layout classes
  layout: {
    container: 'container mx-auto px-4',
    flex: {
      center: 'flex items-center justify-center',
      between: 'flex items-center justify-between',
      start: 'flex items-center justify-start',
      end: 'flex items-center justify-end',
    },
    grid: {
      '2col': 'grid grid-cols-2 gap-4',
      '3col': 'grid grid-cols-3 gap-4',
      '4col': 'grid grid-cols-4 gap-4',
      responsive: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4',
    },
  },
  
  // Animation classes
  animation: {
    fadeIn: 'animate-in fade-in-0 duration-200',
    fadeOut: 'animate-out fade-out-0 duration-200',
    slideIn: 'slide-in-from-bottom-4 duration-200',
    slideOut: 'slide-out-to-bottom-4 duration-200',
    scaleIn: 'zoom-in-95 duration-200',
    scaleOut: 'zoom-out-95 duration-200',
    pulse: 'animate-pulse',
    bounce: 'animate-bounce',
    spin: 'animate-spin',
  },
};

// Helper functions for combining classes
export const cn = (...classes) => {
  return classes.filter(Boolean).join(' ');
};

// Helper function to create component classes
export const createComponentClass = (component, variant = 'base', options = {}) => {
  const baseClass = themeUtils.components[component]?.base || '';
  const variantClass = themeUtils.components[component]?.variants?.[variant] || '';
  
  return cn(
    baseClass,
    variantClass,
    Object.entries(options).map(([key, value]) => {
      if (key === 'size') {
        return themeUtils.components[component]?.variants?.size?.[value] || '';
      }
      return '';
    }).join(' ')
  );
};

// Helper for responsive classes
export const responsive = (classes) => {
  return {
    base: classes.base || '',
    sm: classes.sm ? `sm:${classes.sm}` : '',
    md: classes.md ? `md:${classes.md}` : '',
    lg: classes.lg ? `lg:${classes.lg}` : '',
    xl: classes.xl ? `xl:${classes.xl}` : '',
  };
};

export default themeUtils;