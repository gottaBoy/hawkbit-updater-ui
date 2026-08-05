/**
 * Enterprise Dashboard Design System
 * 
 * Comprehensive design tokens for consistent, accessible, and scalable UI
 * Following industry best practices and WCAG AA standards
 */

/* ============================================================================
   COLOR SYSTEM - Accessible & Colorblind-Friendly
   ============================================================================ */

export const DASHBOARD_COLORS = {
  // Status Colors (WCAG AA compliant contrast ratios)
  status: {
    critical: 'var(--ant-color-error)',      // Errors, Critical alerts
    warning: 'var(--ant-color-warning)',     // Warnings, Attention needed
    success: 'var(--ant-color-success)',    // Success, Healthy status
    info: 'var(--ant-color-info)',          // Information, Running status
    neutral: 'var(--ant-color-text-tertiary)', // Neutral, Unknown status
    paused: 'var(--ant-color-purple)',      // Paused, Pending approval
  },

  // Chart Colors (Optimized for colorblind users)
  charts: {
    // Categorical data (qualitative) - 8 distinct colors
    categorical: [
      'var(--ant-color-primary)',   // Blue
      'var(--ant-color-purple)',    // Purple
      'var(--ant-color-pink)',      // Pink
      'var(--ant-color-warning)',   // Amber
      'var(--ant-color-success)',   // Emerald
      'var(--ant-color-error)',     // Red
      'var(--ant-color-cyan)',      // Cyan
      'var(--ant-color-info)',      // Info
    ],
    
    // Sequential data (quantitative low → high) - 5 steps
    sequential: {
      blue: ['#dbeafe', '#93c5fd', '#3b82f6', '#1d4ed8', '#1e3a8a'],
      green: ['#d1fae5', '#6ee7b7', '#10b981', '#047857', '#064e3b'],
      orange: ['#fed7aa', '#fdba74', '#fb923c', '#ea580c', '#9a3412'],
    },
    
    // Diverging data (negative ↔ neutral ↔ positive) - 5 steps
    diverging: ['#dc2626', '#f59e0b', '#fbbf24', '#a3e635', '#10b981'],
  },

  // Legacy gradient aliases now resolve to semantic solid colors.
  gradients: {
    primary: 'var(--ant-color-primary)',
    success: 'var(--ant-color-success)',
    warning: 'var(--ant-color-warning)',
    error: 'var(--ant-color-error)',
    info: 'var(--ant-color-info)',
    glass: 'var(--ant-color-bg-container)',
  },

  // Glass morphism effects
  glass: {
    light: {
      background: 'var(--ant-color-bg-container)',
      border: 'var(--ant-color-border-secondary)',
      shadow: 'none',
    },
    dark: {
      background: 'var(--ant-color-bg-container)',
      border: 'var(--ant-color-border-secondary)',
      shadow: 'none',
    },
  },
} as const;

/* ============================================================================
   TYPOGRAPHY SYSTEM - Readable & Scalable
   ============================================================================ */

export const TYPOGRAPHY = {
  // Font Families
  fontFamily: {
    sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif',
    mono: '"JetBrains Mono", "Fira Code", "Courier New", monospace',
    display: 'var(--font-sans)',
  },

  // Font Sizes
  fontSize: {
    xs: '0.75rem',    // 12px
    sm: '0.8125rem',  // 13px
    base: '0.875rem', // 14px
    lg: '1rem',       // 16px
    xl: '1.125rem',   // 18px
    '2xl': '1.375rem',// 22px
    '3xl': '1.625rem',// 26px
    '4xl': '1.875rem',// 30px
    '5xl': '2.25rem', // 36px
  },

  // Font Weights
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
  },

  // Line Heights
  lineHeight: {
    tight: 1.2,
    snug: 1.4,
    normal: 1.6,
    relaxed: 1.8,
  },

  // Letter Spacing
  letterSpacing: {
    tighter: '0',
    tight: '0',
    normal: '0',
    wide: '0',
    wider: '0',
    widest: '0',
  },

  // Component-specific styles
  components: {
    // Dashboard Title
    h1: {
      fontSize: '1.375rem',    // 22px
      fontWeight: 600,
      lineHeight: 1.25,
      letterSpacing: '0',
      fontFamily: 'var(--font-sans)',
    },

    // Widget Title
    h2: {
      fontSize: '1rem',        // 16px
      fontWeight: 600,
      lineHeight: 1.375,
      letterSpacing: '0',
    },

    // Section Title
    h3: {
      fontSize: '0.875rem',    // 14px
      fontWeight: 600,
      lineHeight: 1.4,
      letterSpacing: '0',
      textTransform: 'none' as const,
    },

    // Metric Value (Big numbers)
    metric: {
      fontSize: '1.5rem',      // 24px
      fontWeight: 600,
      lineHeight: 1.2,
      fontFamily: 'var(--font-sans)',
    },

    // Metric Label
    metricLabel: {
      fontSize: '0.8125rem',   // 13px
      fontWeight: 500,
      lineHeight: 1.4,
      letterSpacing: '0',
      textTransform: 'none' as const,
    },

    // Body Text
    body: {
      fontSize: '0.875rem',    // 14px
      fontWeight: 400,
      lineHeight: 1.5,
    },

    // Caption/Helper Text
    caption: {
      fontSize: '0.75rem',     // 12px
      fontWeight: 400,
      lineHeight: 1.4,
    },
  },
} as const;

/* ============================================================================
   SPACING SYSTEM - 8px Grid System
   ============================================================================ */

export const SPACING = {
  0: '0',
  0.5: '0.125rem',   // 2px
  1: '0.25rem',      // 4px
  2: '0.5rem',       // 8px
  3: '0.75rem',      // 12px
  4: '1rem',         // 16px
  5: '1.25rem',      // 20px
  6: '1.5rem',       // 24px
  7: '1.75rem',      // 28px
  8: '2rem',         // 32px
  10: '2.5rem',      // 40px
  12: '3rem',        // 48px
  16: '4rem',        // 64px
  20: '5rem',        // 80px
  24: '6rem',        // 96px
} as const;

/* ============================================================================
   BREAKPOINTS - Mobile-First Responsive Design
   ============================================================================ */

export const BREAKPOINTS = {
  xs: '0px',         // Extra small devices (portrait phones)
  sm: '640px',       // Small devices (landscape phones)
  md: '768px',       // Medium devices (tablets)
  lg: '1024px',      // Large devices (laptops)
  xl: '1280px',      // Extra large devices (desktops)
  '2xl': '1536px',   // 2X large devices (large desktops)
} as const;

export const MEDIA_QUERIES = {
  xs: `@media (min-width: ${BREAKPOINTS.xs})`,
  sm: `@media (min-width: ${BREAKPOINTS.sm})`,
  md: `@media (min-width: ${BREAKPOINTS.md})`,
  lg: `@media (min-width: ${BREAKPOINTS.lg})`,
  xl: `@media (min-width: ${BREAKPOINTS.xl})`,
  '2xl': `@media (min-width: ${BREAKPOINTS['2xl']})`,
  
  // Range queries
  smOnly: `@media (min-width: ${BREAKPOINTS.sm}) and (max-width: ${BREAKPOINTS.md})`,
  mdOnly: `@media (min-width: ${BREAKPOINTS.md}) and (max-width: ${BREAKPOINTS.lg})`,
  lgOnly: `@media (min-width: ${BREAKPOINTS.lg}) and (max-width: ${BREAKPOINTS.xl})`,
  
  // Max-width queries (for mobile-first approach)
  maxSm: `@media (max-width: ${BREAKPOINTS.sm})`,
  maxMd: `@media (max-width: ${BREAKPOINTS.md})`,
  maxLg: `@media (max-width: ${BREAKPOINTS.lg})`,
  maxXl: `@media (max-width: ${BREAKPOINTS.xl})`,
} as const;

/* ============================================================================
   SHADOWS - Elevation System (Material Design inspired)
   ============================================================================ */

export const SHADOWS = {
  none: 'none',
  sm: 'var(--shadow-sm)',
  base: 'var(--shadow-sm)',
  md: 'var(--shadow-md)',
  lg: 'var(--shadow-lg)',
  xl: 'var(--shadow-xl)',
  '2xl': 'var(--shadow-xl)',
  inner: 'var(--shadow-inner)',
  
  // Colored shadows for emphasis
  primaryGlow: '0 2px 8px rgba(var(--color-primary-rgb), 0.16)',
  successGlow: '0 2px 8px rgba(var(--color-success-rgb), 0.16)',
  warningGlow: '0 2px 8px rgba(var(--color-warning-rgb), 0.16)',
  errorGlow: '0 2px 8px rgba(var(--color-error-rgb), 0.16)',
} as const;

/* ============================================================================
   BORDER RADIUS - Rounded Corners
   ============================================================================ */

export const BORDER_RADIUS = {
  none: '0',
  sm: '0.25rem',    // 4px
  base: '0.375rem',  // 6px
  md: '0.5rem',     // 8px
  lg: '0.5rem',     // 8px
  xl: '0.75rem',    // 12px
  '2xl': '1rem',    // 16px
  full: '9999px',   // Circular
} as const;

/* ============================================================================
   Z-INDEX - Layering System
   ============================================================================ */

export const Z_INDEX = {
  base: 0,
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modalBackdrop: 1040,
  modal: 1050,
  popover: 1060,
  tooltip: 1070,
  notification: 1080,
} as const;

/* ============================================================================
   TRANSITIONS - Animation Timing
   ============================================================================ */

export const TRANSITIONS = {
  // Duration
  duration: {
    instant: '75ms',
    fast: '120ms',
    base: '160ms',
    moderate: '240ms',
    slow: '500ms',
  },

  // Easing functions
  easing: {
    linear: 'linear',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    sharp: 'cubic-bezier(0.4, 0, 0.6, 1)',
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },

  // Common transitions
  default: 'color 160ms ease, background-color 160ms ease, border-color 160ms ease, box-shadow 160ms ease',
  fast: 'color 120ms ease, background-color 120ms ease, border-color 120ms ease',
  slow: 'color 240ms ease, background-color 240ms ease, border-color 240ms ease',
  color: 'color 160ms ease, background-color 160ms ease',
  transform: 'transform 160ms ease',
  opacity: 'opacity 160ms ease',
} as const;

/* ============================================================================
   ACCESSIBILITY - Motion & Contrast Preferences
   ============================================================================ */

export const A11Y = {
  // Reduced motion media query
  reducedMotion: '@media (prefers-reduced-motion: reduce)',
  
  // High contrast media query
  highContrast: '@media (prefers-contrast: high)',
  
  // Focus styles
  focusRing: {
    default: '0 0 0 3px var(--ant-color-primary-bg)',
    error: '0 0 0 3px var(--ant-color-error-bg)',
    success: '0 0 0 3px var(--ant-color-success-bg)',
  },
  
  // Minimum touch target size (WCAG 2.1 Level AAA)
  minTouchTarget: '44px',
} as const;

/* ============================================================================
   WIDGET PRIORITIES - Enterprise Dashboard Layout
   ============================================================================ */

export const WIDGET_PRIORITIES = {
  critical: {
    // Always visible, largest size
    priority: 1,
    defaultSize: { span: 2, minHeight: 168 },
    collapsible: false,
  },
  high: {
    // Visible on desktop, collapsible on mobile
    priority: 2,
    defaultSize: { span: 1, minHeight: 144 },
    collapsible: true,
  },
  medium: {
    // Hidden on mobile by default
    priority: 3,
    defaultSize: { span: 1, minHeight: 128 },
    collapsible: true,
  },
  low: {
    // Only visible on large screens
    priority: 4,
    defaultSize: { span: 1, minHeight: 120 },
    collapsible: true,
  },
} as const;

/* ============================================================================
   CHART CONFIGURATION - Default Settings
   ============================================================================ */

export const CHART_CONFIG = {
  // Default chart dimensions
  defaultHeight: 240,
  minHeight: 180,
  maxHeight: 600,

  // Animation settings
  animation: {
    duration: 300,
    easing: 'ease-out',
    // Respect user's motion preferences
    reducedMotionDuration: 0,
  },

  // Grid and axis styling
  grid: {
    stroke: 'var(--ant-color-border-secondary)',
    strokeDasharray: '3 3',
    opacity: 0.5,
  },

  axis: {
    stroke: 'var(--ant-color-border)',
    fontSize: '12px',
    fontFamily: TYPOGRAPHY.fontFamily.sans,
  },

  // Tooltip styling
  tooltip: {
    backgroundColor: 'var(--ant-color-bg-elevated)',
    border: '1px solid var(--ant-color-border)',
    borderRadius: BORDER_RADIUS.base,
    padding: SPACING[3],
    boxShadow: SHADOWS.lg,
  },
} as const;

/* ============================================================================
   TYPE EXPORTS - TypeScript Support
   ============================================================================ */

export type StatusColor = keyof typeof DASHBOARD_COLORS.status;
export type ChartPalette = keyof typeof DASHBOARD_COLORS.charts;
export type GradientName = keyof typeof DASHBOARD_COLORS.gradients;
export type Breakpoint = keyof typeof BREAKPOINTS;
export type Shadow = keyof typeof SHADOWS;
export type BorderRadius = keyof typeof BORDER_RADIUS;
export type TransitionDuration = keyof typeof TRANSITIONS.duration;
export type TransitionEasing = keyof typeof TRANSITIONS.easing;
