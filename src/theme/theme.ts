import { createTheme, ThemeOptions } from '@mui/material/styles';

// Stitch Design System - Light Theme Tokens
const lightTokens = {
  // Primary - Indigo Academic
  primary: {
    main: '#1F108E',
    light: '#3730A3',
    dark: '#231691',
    contrastText: '#FFFFFF',
  },
  // Secondary
  secondary: {
    main: '#5B5A86',
    light: '#CDCAFD',
    dark: '#43426D',
    contrastText: '#FFFFFF',
  },
  // Tertiary
  tertiary: {
    main: '#511C00',
    light: '#752C00',
    dark: '#3D1500',
    contrastText: '#FFFFFF',
  },
  // Error
  error: {
    main: '#BA1A1A',
    light: '#FFDAD6',
    dark: '#93000A',
    contrastText: '#FFFFFF',
  },
  // Success
  success: {
    main: '#15803D',
    light: '#DCFCE7',
    dark: '#14532D',
    contrastText: '#FFFFFF',
  },
  // Warning
  warning: {
    main: '#B45309',
    light: '#FEF3C7',
    dark: '#78350F',
    contrastText: '#FFFFFF',
  },
  // Info
  info: {
    main: '#1D4ED8',
    light: '#DBEAFE',
    dark: '#1E3A8A',
    contrastText: '#FFFFFF',
  },
  // Background & Surface (Material 3 tonal palette)
  background: {
    default: '#F8F9FC',
    paper: '#FFFFFF',
  },
  // Surface containers
  surface: {
    // surface-container-lowest
    0: '#FFFFFF',
    // surface-container-low
    1: '#F3F4F8',
    // surface-container
    2: '#ECEEF4',
    // surface-container-high
    3: '#E4E6EE',
    // surface-container-highest
    4: '#DCDFE8',
  },
  // Text
  text: {
    primary: '#1B1B22',
    secondary: '#464553',
    disabled: '#777584',
  },
  // Divider / Outline
  divider: '#D5D7E2',
  outline: '#777584',
  outlineVariant: '#D5D7E2',
  // Shadow
  shadow: '#000000',
};

// Stitch Design System - Dark Theme Tokens
const darkTokens = {
  // Primary - Indigo Academic (lighter for dark mode)
  primary: {
    main: '#C3C0FF',
    light: '#D6D3FF',
    dark: '#A5A2E8',
    contrastText: '#1B1B22',
  },
  // Secondary
  secondary: {
    main: '#A5A3D6',
    light: '#C5C3E8',
    dark: '#8482B8',
    contrastText: '#1B1B22',
  },
  // Tertiary
  tertiary: {
    main: '#D69E8A',
    light: '#E8B8A5',
    dark: '#C4856E',
    contrastText: '#1B1B22',
  },
  // Error
  error: {
    main: '#F2B8B5',
    light: '#FCDDDD',
    dark: '#CF7979',
    contrastText: '#1B1B22',
  },
  // Success
  success: {
    main: '#86D5A8',
    light: '#A8E5C5',
    dark: '#68B586',
    contrastText: '#1B1B22',
  },
  // Warning
  warning: {
    main: '#F9D490',
    light: '#FBE6B8',
    dark: '#D9B06E',
    contrastText: '#1B1B22',
  },
  // Info
  info: {
    main: '#9CC1F5',
    light: '#B8D4F8',
    dark: '#7A9DE8',
    contrastText: '#1B1B22',
  },
  // Background & Surface (Material 3 tonal palette for dark)
  background: {
    default: '#0A0A0A',
    paper: '#161616',
  },
  // Surface containers (dark)
  surface: {
    // surface-container-lowest
    0: '#0A0A0A',
    // surface-container-low
    1: '#131313',
    // surface-container
    2: '#1C1C1C',
    // surface-container-high
    3: '#252525',
    // surface-container-highest
    4: '#2E2E2E',
  },
  // Text
  text: {
    primary: '#E5E7EB',
    secondary: '#A1A1AA',
    disabled: '#71717A',
  },
  // Divider / Outline
  divider: '#333333',
  outline: '#71717A',
  outlineVariant: '#333333',
  // Shadow
  shadow: '#000000',
};

// Shared tokens for both themes
const sharedTokens = {
  // Typography - Stitch Design System
  typography: {
    fontFamily: '"Instrument Sans", "Mulish", "Source Code Pro", sans-serif',
    fontFamilyDisplay: '"Mulish", "Instrument Sans", sans-serif',
    fontFamilyMono: '"Source Code Pro", "Instrument Sans", monospace',

    // Display
    displayLg: {
      fontFamily: '"Mulish", sans-serif',
      fontSize: '36px',
      fontWeight: 700,
      lineHeight: '44px',
      letterSpacing: '-0.5px',
    },
    displayLgMobile: {
      fontFamily: '"Mulish", sans-serif',
      fontSize: '28px',
      fontWeight: 700,
      lineHeight: '36px',
      letterSpacing: '-0.25px',
    },

    // Headlines
    headlineLg: {
      fontFamily: '"Mulish", sans-serif',
      fontSize: '24px',
      fontWeight: 700,
      lineHeight: '32px',
      letterSpacing: '-0.25px',
    },
    headlineMd: {
      fontFamily: '"Mulish", sans-serif',
      fontSize: '20px',
      fontWeight: 700,
      lineHeight: '28px',
      letterSpacing: '-0.15px',
    },

    // Titles
    titleLg: {
      fontFamily: '"Instrument Sans", sans-serif',
      fontSize: '18px',
      fontWeight: 600,
      lineHeight: '26px',
      letterSpacing: '0px',
    },
    titleMd: {
      fontFamily: '"Instrument Sans", sans-serif',
      fontSize: '15px',
      fontWeight: 600,
      lineHeight: '22px',
      letterSpacing: '0px',
    },

    // Body
    bodyMd: {
      fontFamily: '"Instrument Sans", sans-serif',
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: '20px',
      letterSpacing: '0px',
    },
    bodySm: {
      fontFamily: '"Instrument Sans", sans-serif',
      fontSize: '13px',
      fontWeight: 400,
      lineHeight: '18px',
      letterSpacing: '0px',
    },

    // Labels
    labelLg: {
      fontFamily: '"Instrument Sans", sans-serif',
      fontSize: '14px',
      fontWeight: 600,
      lineHeight: '20px',
      letterSpacing: '0.1px',
    },
    labelMd: {
      fontFamily: '"Instrument Sans", sans-serif',
      fontSize: '12px',
      fontWeight: 600,
      lineHeight: '16px',
      letterSpacing: '0.2px',
    },
    labelSm: {
      fontFamily: '"Instrument Sans", sans-serif',
      fontSize: '11px',
      fontWeight: 600,
      lineHeight: '14px',
      letterSpacing: '0.3px',
    },

    // Mono
    monoMd: {
      fontFamily: '"Source Code Pro", monospace',
      fontSize: '13px',
      fontWeight: 500,
      lineHeight: '18px',
      letterSpacing: '0px',
    },
  },

  // Spacing - Stitch Design System (4px base)
  spacing: (factor: number) => `${factor * 4}px`,

  // Shape - Border Radius
  shape: {
    borderRadius: 8,
    borderRadiusSm: 4,
    borderRadiusMd: 10,
    borderRadiusLg: 12,
    borderRadiusXl: 16,
    borderRadiusFull: '9999px',
  },

  // Transitions - Motion
  transitions: {
    duration: {
      stateChange: '100ms',
      surfaceEnter: '200ms',
      surfaceExit: '150ms',
    },
    easing: {
      stateChange: 'ease-out',
      surfaceEnter: 'cubic-bezier(0.2, 0, 0, 1)',
      surfaceExit: 'cubic-bezier(0.3, 0, 1, 1)',
    },
  },

  // Breakpoints - Stitch uses 1024px for sidebar collapse
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1024, // Stitch mobile breakpoint
      xl: 1440, // Stitch max content width
    },
  },

  // Z-index scale
  zIndex: {
    drawer: 1200,
    modal: 1300,
    snackbar: 1400,
    tooltip: 1500,
    topbar: 1100,
    sidebar: 1200,
    sidebarBackdrop: 1150,
  },
};

// Create component overrides based on tokens
const createComponents = (tokens: typeof lightTokens) => ({
  MuiCssBaseline: {
    styleOverrides: {
      '*': {
        boxSizing: 'border-box',
      },
      html: {
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
      },
      body: {
        backgroundColor: tokens.background.default,
        color: tokens.text.primary,
      },
      // Material Symbols font styling
      '.material-symbols-outlined, .material-symbols-rounded, .material-symbols-sharp, .material-icons': {
        display: 'inline-block',
        width: '1em',
        height: '1em',
        lineHeight: '1 !important',
        boxSizing: 'content-box',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        direction: 'ltr',
        verticalAlign: 'middle',
      },
    },
  },
  MuiButton: {
    defaultProps: {
      disableElevation: true,
      disableRipple: false,
    },
    styleOverrides: {
      root: {
        textTransform: 'none',
        fontFamily: '"Instrument Sans", sans-serif',
        fontWeight: 600,
        borderRadius: sharedTokens.shape.borderRadius,
        padding: '10px 20px',
        transition: `background-color ${sharedTokens.transitions.duration.stateChange} ${sharedTokens.transitions.easing.stateChange}, color ${sharedTokens.transitions.duration.stateChange} ${sharedTokens.transitions.easing.stateChange}, border-color ${sharedTokens.transitions.duration.stateChange} ${sharedTokens.transitions.easing.stateChange}`,
        '&:hover': {
          boxShadow: 'none',
        },
        '&:focus-visible': {
          outline: 'none',
          ring: 2,
          ringColor: tokens.primary.main,
          ringOffset: 2,
        },
      },
      sizeSmall: {
        padding: '6px 12px',
        fontSize: '12px',
      },
      sizeLarge: {
        padding: '12px 24px',
        fontSize: '15px',
      },
    },
    variants: [
      {
        props: { variant: 'primary' as const },
        style: {
          backgroundColor: tokens.primary.main,
          color: tokens.primary.contrastText,
          '&:hover': {
            backgroundColor: tokens.primary.light,
          },
          '&:active': {
            backgroundColor: tokens.primary.dark,
          },
        },
      },
      {
        props: { variant: 'secondary' as const },
        style: {
          backgroundColor: tokens.surface[1],
          color: tokens.text.primary,
          border: `1px solid ${tokens.outlineVariant}`,
          '&:hover': {
            backgroundColor: tokens.surface[2],
          },
        },
      },
      {
        props: { variant: 'outlined' as const },
        style: {
          backgroundColor: 'transparent',
          color: tokens.primary.main,
          border: `1px solid ${tokens.primary.main}`,
          '&:hover': {
            backgroundColor: tokens.primary.main + '10',
          },
        },
      },
      {
        props: { variant: 'ghost' as const },
        style: {
          backgroundColor: 'transparent',
          color: tokens.text.secondary,
          '&:hover': {
            backgroundColor: tokens.surface[1],
          },
        },
      },
      {
        props: { variant: 'destructive' as const },
        style: {
          backgroundColor: tokens.error.main,
          color: tokens.error.contrastText,
          '&:hover': {
            backgroundColor: tokens.error.dark,
          },
        },
      },
    ],
  },
  MuiCard: {
    styleOverrides: {
      root: {
        backgroundColor: tokens.surface[0],
        border: `1px solid ${tokens.outlineVariant}`,
        borderRadius: sharedTokens.shape.borderRadiusLg,
        boxShadow: 'none',
        transition: `background-color ${sharedTokens.transitions.duration.stateChange} ${sharedTokens.transitions.easing.stateChange}, border-color ${sharedTokens.transitions.duration.stateChange} ${sharedTokens.transitions.easing.stateChange}`,
        '&:hover': {
          boxShadow: 'none',
        },
      },
    },
  },
  MuiPaper: {
    styleOverrides: {
      root: {
        backgroundImage: 'none',
      },
      elevation0: {
        boxShadow: 'none',
        backgroundColor: tokens.surface[0],
        border: `1px solid ${tokens.outlineVariant}`,
      },
      elevation1: {
        boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)',
        backgroundColor: tokens.surface[0],
        border: `1px solid ${tokens.outlineVariant}`,
      },
    },
  },
  MuiTableContainer: {
    styleOverrides: {
      root: {
        borderRadius: sharedTokens.shape.borderRadiusLg,
        border: `1px solid ${tokens.outlineVariant}`,
        backgroundColor: tokens.surface[0],
      },
    },
  },
  MuiTableHead: {
    styleOverrides: {
      root: {
        backgroundColor: tokens.surface[1],
        '& .MuiTableCell-head': {
          backgroundColor: tokens.surface[1],
          borderBottom: `1px solid ${tokens.outlineVariant}`,
          color: tokens.text.secondary,
          fontWeight: 600,
          fontSize: '12px',
          fontFamily: '"Instrument Sans", sans-serif',
          padding: '12px 16px',
        },
      },
    },
  },
  MuiTableCell: {
    styleOverrides: {
      root: {
        borderBottom: `1px solid ${tokens.divider}`,
        padding: '12px 16px',
        fontFamily: '"Instrument Sans", sans-serif',
        fontSize: '14px',
      },
      head: {
        fontWeight: 600,
      },
      body: {
        color: tokens.text.primary,
      },
    },
  },
  MuiTableRow: {
    styleOverrides: {
      root: {
        '&:hover': {
          backgroundColor: tokens.surface[1],
        },
        transition: `background-color ${sharedTokens.transitions.duration.stateChange} ${sharedTokens.transitions.easing.stateChange}`,
      },
    },
  },
  MuiInputBase: {
    styleOverrides: {
      root: {
        fontFamily: '"Instrument Sans", sans-serif',
        fontSize: '14px',
        backgroundColor: tokens.surface[0],
        border: `1px solid ${tokens.outlineVariant}`,
        borderRadius: sharedTokens.shape.borderRadius,
        transition: `border-color ${sharedTokens.transitions.duration.stateChange} ${sharedTokens.transitions.easing.stateChange}, box-shadow ${sharedTokens.transitions.duration.stateChange} ${sharedTokens.transitions.easing.stateChange}`,
        '&.Mui-focused': {
          borderColor: tokens.primary.main,
          boxShadow: `0 0 0 1px ${tokens.primary.main}`,
        },
        '&:hover:not(.Mui-disabled):not(.Mui-focused)': {
          borderColor: tokens.outline,
        },
      },
      input: {
        padding: '10px 12px',
        '&::placeholder': {
          color: tokens.text.disabled,
          opacity: 1,
        },
      },
    },
  },
  MuiSelect: {
    styleOverrides: {
      root: {
        backgroundColor: tokens.surface[0],
        border: `1px solid ${tokens.outlineVariant}`,
        borderRadius: sharedTokens.shape.borderRadius,
        '&:hover:not(.Mui-disabled)': {
          borderColor: tokens.outline,
        },
      },
      select: {
        padding: '10px 12px',
      },
      icon: {
        color: tokens.text.secondary,
      },
    },
  },
  MuiMenu: {
    styleOverrides: {
      paper: {
        backgroundColor: tokens.surface[0],
        border: `1px solid ${tokens.outlineVariant}`,
        borderRadius: sharedTokens.shape.borderRadiusLg,
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
      },
    },
  },
  MuiMenuItem: {
    styleOverrides: {
      root: {
        fontFamily: '"Instrument Sans", sans-serif',
        fontSize: '14px',
        padding: '10px 16px',
        '&:hover': {
          backgroundColor: tokens.surface[1],
        },
        '&.Mui-selected': {
          backgroundColor: tokens.primary.main + '10',
          color: tokens.primary.main,
          '&:hover': {
            backgroundColor: tokens.primary.main + '20',
          },
        },
      },
    },
  },
  MuiChip: {
    styleOverrides: {
      root: {
        fontFamily: '"Instrument Sans", sans-serif',
        fontWeight: 600,
        borderRadius: sharedTokens.shape.borderRadiusFull,
        height: '28px',
      },
      sizeSmall: {
        height: '20px',
        fontSize: '11px',
      },
    },
    variants: [
      {
        props: { variant: 'success' as const },
        style: {
          backgroundColor: tokens.success.light,
          color: tokens.success.dark,
        },
      },
      {
        props: { variant: 'warning' as const },
        style: {
          backgroundColor: tokens.warning.light,
          color: tokens.warning.dark,
        },
      },
      {
        props: { variant: 'info' as const },
        style: {
          backgroundColor: tokens.info.light,
          color: tokens.info.dark,
        },
      },
      {
        props: { variant: 'error' as const },
        style: {
          backgroundColor: tokens.error.light,
          color: tokens.error.dark,
        },
      },
      {
        props: { variant: 'neutral' as const },
        style: {
          backgroundColor: tokens.surface[2],
          color: tokens.text.primary,
        },
      },
    ],
  },
  MuiAvatar: {
    styleOverrides: {
      root: {
        fontFamily: '"Mulish", sans-serif',
        fontWeight: 700,
        backgroundColor: tokens.primary.main,
        color: tokens.primary.contrastText,
      },
    },
  },
  MuiBreadcrumbs: {
    styleOverrides: {
      root: {
        fontFamily: '"Instrument Sans", sans-serif',
      },
      separator: {
        color: tokens.text.disabled,
      },
      li: {
        color: tokens.text.secondary,
        fontSize: '13px',
      },
    },
  },
  MuiLink: {
    styleOverrides: {
      root: {
        fontFamily: '"Instrument Sans", sans-serif',
        textDecoration: 'none',
        transition: `color ${sharedTokens.transitions.duration.stateChange} ${sharedTokens.transitions.easing.stateChange}`,
        '&:hover': {
          textDecoration: 'underline',
        },
      },
    },
  },
  MuiTooltip: {
    styleOverrides: {
      tooltip: {
        fontFamily: '"Instrument Sans", sans-serif',
        fontSize: '12px',
        borderRadius: sharedTokens.shape.borderRadius,
        backgroundColor: tokens === darkTokens ? tokens.surface[4] : tokens.text.primary,
        color: tokens === darkTokens ? tokens.text.primary : '#FFFFFF',
        padding: '8px 12px',
      },
    },
  },
  MuiDrawer: {
    styleOverrides: {
      paper: {
        backgroundColor: tokens.surface[0],
        borderRight: `1px solid ${tokens.outlineVariant}`,
        borderRadius: 0,
      },
    },
  },
  MuiAppBar: {
    styleOverrides: {
      root: {
        backgroundColor: tokens.surface[0],
        borderBottom: `1px solid ${tokens.outlineVariant}`,
        boxShadow: 'none',
      },
    },
  },
  MuiIconButton: {
    styleOverrides: {
      root: {
        borderRadius: sharedTokens.shape.borderRadius,
        transition: `background-color ${sharedTokens.transitions.duration.stateChange} ${sharedTokens.transitions.easing.stateChange}`,
        '&:hover': {
          backgroundColor: tokens.surface[1],
        },
      },
    },
  },
  MuiDivider: {
    styleOverrides: {
      root: {
        borderColor: tokens.divider,
      },
    },
  },
  MuiTabs: {
    styleOverrides: {
      indicator: {
        backgroundColor: tokens.primary.main,
        height: 3,
        borderRadius: '3px 3px 0 0',
      },
    },
  },
  MuiTab: {
    styleOverrides: {
      root: {
        fontFamily: '"Instrument Sans", sans-serif',
        fontWeight: 600,
        fontSize: '13px',
        textTransform: 'none',
        minHeight: 48,
        color: tokens.text.secondary,
        '&.Mui-selected': {
          color: tokens.primary.main,
        },
      },
    },
  },
});

// Create theme function
export const createAppTheme = (mode: 'light' | 'dark') => {
  const tokens = mode === 'light' ? lightTokens : darkTokens;

  return createTheme({
    palette: {
      mode,
      primary: tokens.primary,
      secondary: tokens.secondary,
      error: tokens.error,
      success: tokens.success,
      warning: tokens.warning,
      info: tokens.info,
      background: tokens.background,
      text: tokens.text,
      divider: tokens.divider,
      // Custom palette extensions
      surface: tokens.surface,
      outline: tokens.outline,
      outlineVariant: tokens.outlineVariant,
      shadow: tokens.shadow,
    },
    typography: {
      fontFamily: sharedTokens.typography.fontFamily,
      // Override MUI defaults with Stitch tokens
      h1: sharedTokens.typography.displayLg,
      h2: sharedTokens.typography.displayLgMobile,
      h3: sharedTokens.typography.headlineLg,
      h4: sharedTokens.typography.headlineMd,
      h5: sharedTokens.typography.titleLg,
      h6: sharedTokens.typography.titleMd,
      body1: sharedTokens.typography.bodyMd,
      body2: sharedTokens.typography.bodySm,
      button: sharedTokens.typography.labelLg,
      caption: sharedTokens.typography.labelSm,
      overline: sharedTokens.typography.labelSm,
    },
    shape: {
      borderRadius: sharedTokens.shape.borderRadius,
    },
    spacing: 4, // 4px base unit
    breakpoints: sharedTokens.breakpoints,
    zIndex: sharedTokens.zIndex,
    transitions: {
      duration: {
        shortest: 100,
        shorter: 200,
        short: 200,
        standard: 300,
        complex: 375,
        enteringScreen: 200,
        leavingScreen: 150,
      },
      easing: {
        easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
        easeOut: 'cubic-bezier(0.2, 0, 0, 1)',
        easeIn: 'cubic-bezier(0.4, 0, 0.2, 1)',
        sharp: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
    components: createComponents(tokens),
    // Custom properties for easy access
    custom: {
      sidebarWidth: 248,
      topbarHeight: 64,
      maxContentWidth: 1440,
      mobileBreakpoint: 1024,
      spacing: sharedTokens.spacing,
      shape: sharedTokens.shape,
      transitions: {
        duration: {
          ...sharedTokens.transitions.duration,
          shortest: 150,
          shorter: 200,
          short: 250,
          standard: 300,
          complex: 500,
          enteringScreen: 200,
          leavingScreen: 150,
          stateChange: 200,
          surfaceEnter: 200,
          surfaceExit: 150,
        },
        easing: {
          ...sharedTokens.transitions.easing,
          easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
          easeOut: 'cubic-bezier(0.2, 0, 0, 1)',
          easeIn: 'cubic-bezier(0.4, 0, 0.2, 1)',
          sharp: 'cubic-bezier(0.4, 0, 0.2, 1)',
          stateChange: 'cubic-bezier(0.4, 0, 0.2, 1)',
          surfaceEnter: 'cubic-bezier(0.4, 0, 0.2, 1)',
          surfaceExit: 'cubic-bezier(0.4, 0, 0.2, 1)',
        },
      },
      typography: sharedTokens.typography,
    },
  });
};

// Default light theme for backward compatibility
export const theme = createAppTheme('light');

// Type augmentation for custom properties
declare module '@mui/material/styles' {
  interface Theme {
    custom: {
      sidebarWidth: number;
      topbarHeight: number;
      maxContentWidth: number;
      mobileBreakpoint: number;
      spacing: (factor: number) => string;
      shape: {
        borderRadius: number;
        borderRadiusSm: number;
        borderRadiusMd: number;
        borderRadiusLg: number;
        borderRadiusXl: number;
        borderRadiusFull: string;
      };
      transitions: {
        duration: {
          shortest: number;
          shorter: number;
          short: number;
          standard: number;
          complex: number;
          enteringScreen: number;
          leavingScreen: number;
          stateChange: number;
          surfaceEnter: number;
          surfaceExit: number;
        };
        easing: {
          easeInOut: string;
          easeOut: string;
          easeIn: string;
          sharp: string;
          stateChange: string;
          surfaceEnter: string;
          surfaceExit: string;
        };
      };
      typography: {
        fontFamily: string;
        fontFamilyDisplay: string;
        fontFamilyMono: string;
        displayLg: React.CSSProperties;
        displayLgMobile: React.CSSProperties;
        headlineLg: React.CSSProperties;
        headlineMd: React.CSSProperties;
        titleLg: React.CSSProperties;
        titleMd: React.CSSProperties;
        bodyMd: React.CSSProperties;
        bodySm: React.CSSProperties;
        labelLg: React.CSSProperties;
        labelMd: React.CSSProperties;
        labelSm: React.CSSProperties;
        monoMd: React.CSSProperties;
      };
    };
  }
  interface ThemeOptions {
    custom?: Theme['custom'];
  }
  interface Palette {
    surface: typeof lightTokens.surface;
    outline: string;
    outlineVariant: string;
    shadow: string;
  }
  interface PaletteOptions {
    surface?: typeof lightTokens.surface;
    outline?: string;
    outlineVariant?: string;
    shadow?: string;
  }
  interface PaletteColor {}
  interface SimplePaletteColorOptions {
    contrastText?: string;
  }
  interface TypographyVariants {
    displayLg: React.CSSProperties;
    displayLgMobile: React.CSSProperties;
    headlineLg: React.CSSProperties;
    headlineMd: React.CSSProperties;
    titleLg: React.CSSProperties;
    titleMd: React.CSSProperties;
    bodyMd: React.CSSProperties;
    bodySm: React.CSSProperties;
    labelLg: React.CSSProperties;
    labelMd: React.CSSProperties;
    labelSm: React.CSSProperties;
    monoMd: React.CSSProperties;
  }
  interface TypographyVariantsOptions {
    displayLg?: React.CSSProperties;
    displayLgMobile?: React.CSSProperties;
    headlineLg?: React.CSSProperties;
    headlineMd?: React.CSSProperties;
    titleLg?: React.CSSProperties;
    titleMd?: React.CSSProperties;
    bodyMd?: React.CSSProperties;
    bodySm?: React.CSSProperties;
    labelLg?: React.CSSProperties;
    labelMd?: React.CSSProperties;
    labelSm?: React.CSSProperties;
    monoMd?: React.CSSProperties;
  }
  interface TypographyVariantsOverrides {
    titleMd: 'titleMd';
  }
  interface Shape {
    borderRadiusSm: number;
    borderRadiusMd: number;
    borderRadiusLg: number;
    borderRadiusXl: number;
    borderRadiusFull: string;
  }
  interface ZIndex {
    drawer: number;
    modal: number;
    snackbar: number;
    tooltip: number;
    topbar: number;
    sidebar: number;
    sidebarBackdrop: number;
  }
}

declare module '@mui/material/Button' {
  interface ButtonPropsVariantOverrides {
    primary: true;
    secondary: true;
    outlined: true;
    ghost: true;
    destructive: true;
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    titleMd: true;
  }
}

declare module '@mui/material/Chip' {
  interface ChipPropsVariantOverrides {
    success: true;
    warning: true;
    info: true;
    error: true;
    neutral: true;
  }
}

export default theme;
