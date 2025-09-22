// src/context/ThemeContext.jsx
import React, { createContext, useContext } from 'react';

// Centralized Theme Configuration
export const THEME_CONFIG = {
  // Color Palette
  colors: {
    // Background Colors
    background: {
      primary: '#0E0E0E',      // Main background
      secondary: '#1A1A1A',    // Card backgrounds, modal backgrounds
      tertiary: '#252525',     // Form inputs, nested components
      quaternary: '#2A2A2A',   // Hover states, active elements
    },
    
    // Text Colors
    text: {
      primary: '#FFFFFF',       // Main text, headings
      secondary: '#E5E5E5',     // Subheadings, important text
      tertiary: '#A0A0A0',      // Body text, descriptions
      quaternary: '#666666',    // Disabled text, hints
      placeholder: '#9CA3AF',   // Input placeholders
    },
    
    // Border Colors
    border: {
      primary: 'rgba(255, 255, 255, 0.1)',        // Default borders
      secondary: 'rgba(255, 255, 255, 0.05)',      // Subtle borders
      hover: 'rgba(255, 255, 255, 0.2)',          // Hover states
      focus: 'rgba(6, 182, 212, 0.5)',            // Focus rings
    },
    
    // Brand Colors (Cyan/Blue Gradient)
    brand: {
      cyan: {
        50: '#06b6d4',   // Primary cyan
        100: '#0891b2',  // Darker cyan
        200: '#0e7490',  // Even darker cyan
        500: '#06b6d4',  // Main brand color
        600: '#0891b2',  // Hover state
      },
      blue: {
        50: '#3b82f6',   // Primary blue
        100: '#2563eb',  // Darker blue
        500: '#3b82f6',  // Main blue
        600: '#2563eb',  // Hover state
      },
      // Gradient combinations
      gradient: {
        primary: 'from-cyan-500 to-blue-500',
        hover: 'from-cyan-600 to-blue-600',
        success: 'from-green-500 to-emerald-500',
        warning: 'from-yellow-500 to-orange-500',
        error: 'from-red-500 to-pink-500',
      }
    },
    
    // Status Colors
    status: {
      success: {
        bg: 'bg-green-500',
        text: 'text-green-500',
        border: 'border-green-500/50',
        light: 'bg-green-500/20',
      },
      warning: {
        bg: 'bg-yellow-500',
        text: 'text-yellow-500',
        border: 'border-yellow-500/50',
        light: 'bg-yellow-500/20',
      },
      error: {
        bg: 'bg-red-500',
        text: 'text-red-500',
        border: 'border-red-500/50',
        light: 'bg-red-500/20',
      },
      info: {
        bg: 'bg-blue-500',
        text: 'text-blue-500',
        border: 'border-blue-500/50',
        light: 'bg-blue-500/20',
      },
    },
    
    // Semantic Colors
    semantic: {
      active: '#06b6d4',           // Active states, selected items
      hover: 'rgba(255, 255, 255, 0.05)',  // Hover backgrounds
      selected: 'rgba(6, 182, 212, 0.1)',    // Selected backgrounds
      disabled: 'rgba(255, 255, 255, 0.3)',  // Disabled states
    },
  },
  
  // Spacing Scale
  spacing: {
    px: '1px',
    0: '0',
    1: '0.25rem',  // 4px
    2: '0.5rem',   // 8px
    3: '0.75rem',  // 12px
    4: '1rem',     // 16px
    5: '1.25rem',  // 20px
    6: '1.5rem',   // 24px
    8: '2rem',     // 32px
    10: '2.5rem',  // 40px
    12: '3rem',    // 48px
    16: '4rem',    // 64px
    20: '5rem',    // 80px
    24: '6rem',    // 96px
    32: '8rem',    // 128px
  },
  
  // Border Radius
  borderRadius: {
    none: '0',
    sm: '0.125rem',   // 2px
    md: '0.375rem',   // 6px
    lg: '0.5rem',     // 8px
    xl: '0.75rem',    // 12px
    '2xl': '1rem',    // 16px
    '3xl': '1.5rem',  // 24px
    full: '9999px',
  },
  
  // Shadows
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
    '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
    none: 'none',
  },
  
  // Typography
  typography: {
    fontFamily: {
      sans: ['Inter', 'system-ui', 'sans-serif'],
      mono: ['JetBrains Mono', 'Consolas', 'monospace'],
    },
    fontSize: {
      xs: '0.75rem',     // 12px
      sm: '0.875rem',    // 14px
      base: '1rem',      // 16px
      lg: '1.125rem',    // 18px
      xl: '1.25rem',     // 20px
      '2xl': '1.5rem',   // 24px
      '3xl': '1.875rem', // 30px
      '4xl': '2.25rem',  // 36px
      '5xl': '3rem',     // 48px
    },
    fontWeight: {
      light: '300',
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
      extrabold: '800',
    },
    lineHeight: {
      tight: '1.25',
      snug: '1.375',
      normal: '1.5',
      relaxed: '1.625',
      loose: '2',
    },
  },
  
  // Transitions
  transitions: {
    duration: {
      fast: '150ms',
      normal: '200ms',
      slow: '300ms',
    },
    easing: {
      linear: 'linear',
      ease: 'ease',
      easeIn: 'ease-in',
      easeOut: 'ease-out',
      easeInOut: 'ease-in-out',
    },
  },
  
  // Z-Index Scale
  zIndex: {
    dropdown: '1000',
    sticky: '1020',
    fixed: '1030',
    modal: '1040',
    popover: '1050',
    tooltip: '1060',
    toast: '1070',
  },
  
  // Breakpoints
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },
  
  // Component-specific styles
  components: {
    // Button styles
    button: {
      base: 'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background',
      variants: {
        size: {
          sm: 'h-8 px-3 text-xs',
          md: 'h-9 px-4 py-2',
          lg: 'h-10 px-6 text-base',
          xl: 'h-11 px-8',
        },
        variant: {
          default: 'bg-primary text-primary-foreground hover:bg-primary/90',
          destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
          outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
          secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
          ghost: 'hover:bg-accent hover:text-accent-foreground',
          link: 'text-primary underline-offset-4 hover:underline',
        },
      },
    },
    
    // Input styles
    input: {
      base: 'flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
    },
    
    // Card styles
    card: {
      base: 'rounded-lg border bg-card text-card-foreground shadow-sm',
      header: 'flex flex-col space-y-1.5 p-6',
      title: 'text-lg font-semibold leading-none tracking-tight',
      description: 'text-sm text-muted-foreground',
      content: 'p-6 pt-0',
      footer: 'flex items-center p-6 pt-0',
    },
    
    // Badge styles
    badge: {
      base: 'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
      variants: {
        variant: {
          default: 'border-transparent bg-primary text-primary-foreground hover:bg-primary/80',
          secondary: 'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
          destructive: 'border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80',
          outline: 'text-foreground',
        },
      },
    },
  },
  
  // Animation classes
  animations: {
    fadeIn: 'animate-in fade-in-0 duration-200',
    fadeOut: 'animate-out fade-out-0 duration-200',
    slideIn: 'slide-in-from-bottom-4 duration-200',
    slideOut: 'slide-out-to-bottom-4 duration-200',
    scaleIn: 'zoom-in-95 duration-200',
    scaleOut: 'zoom-out-95 duration-200',
  },
};

// Create Theme Context
const ThemeContext = createContext();

// Theme Provider Component
export const ThemeProvider = ({ children }) => {
  return (
    <ThemeContext.Provider value={{ theme: THEME_CONFIG }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook to use theme
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// Utility functions for common styling patterns
export const createThemeClass = (baseClass, themeConfig = {}) => {
  return `${baseClass} ${Object.entries(themeConfig)
    .map(([key, value]) => `${key}-${value}`)
    .join(' ')}`;
};

// CSS custom properties for theme
export const generateThemeCSS = () => {
  const { colors } = THEME_CONFIG;
  return `
    :root {
      /* Background Colors */
      --color-bg-primary: ${colors.background.primary};
      --color-bg-secondary: ${colors.background.secondary};
      --color-bg-tertiary: ${colors.background.tertiary};
      --color-bg-quaternary: ${colors.background.quaternary};
      
      /* Text Colors */
      --color-text-primary: ${colors.text.primary};
      --color-text-secondary: ${colors.text.secondary};
      --color-text-tertiary: ${colors.text.tertiary};
      --color-text-quaternary: ${colors.text.quaternary};
      --color-text-placeholder: ${colors.text.placeholder};
      
      /* Border Colors */
      --color-border-primary: ${colors.border.primary};
      --color-border-secondary: ${colors.border.secondary};
      --color-border-hover: ${colors.border.hover};
      --color-border-focus: ${colors.border.focus};
      
      /* Brand Colors */
      --color-brand-cyan: ${colors.brand.cyan[500]};
      --color-brand-cyan-hover: ${colors.brand.cyan[600]};
      --color-brand-blue: ${colors.brand.blue[500]};
      --color-brand-blue-hover: ${colors.brand.blue[600]};
      
      /* Semantic Colors */
      --color-active: ${colors.semantic.active};
      --color-hover: ${colors.semantic.hover};
      --color-selected: ${colors.semantic.selected};
      --color-disabled: ${colors.semantic.disabled};
      
      /* Spacing */
      --spacing-1: ${THEME_CONFIG.spacing[1]};
      --spacing-2: ${THEME_CONFIG.spacing[2]};
      --spacing-3: ${THEME_CONFIG.spacing[3]};
      --spacing-4: ${THEME_CONFIG.spacing[4]};
      --spacing-6: ${THEME_CONFIG.spacing[6]};
      --spacing-8: ${THEME_CONFIG.spacing[8]};
      
      /* Border Radius */
      --radius-sm: ${THEME_CONFIG.borderRadius.sm};
      --radius-md: ${THEME_CONFIG.borderRadius.md};
      --radius-lg: ${THEME_CONFIG.borderRadius.lg};
      --radius-xl: ${THEME_CONFIG.borderRadius.xl};
      
      /* Transitions */
      --transition-fast: ${THEME_CONFIG.transitions.duration.fast} ${THEME_CONFIG.transitions.easing.easeInOut};
      --transition-normal: ${THEME_CONFIG.transitions.duration.normal} ${THEME_CONFIG.transitions.easing.easeInOut};
      --transition-slow: ${THEME_CONFIG.transitions.duration.slow} ${THEME_CONFIG.transitions.easing.easeInOut};
    }
  `;
};

export default ThemeContext;