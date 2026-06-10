import { Platform } from 'react-native';

// Kairo Color Palette — Cinematic Photography Theme
export const darkColors = {
  // Core
  background: '#0B0C10',        // Obsidian Black — total darkness
  surface: '#1A1D24',           // Deep Charcoal
  surfaceElevated: '#252A33',   // Dark Steel
  border: '#3A3F4C',            // Muted Steel

  // Accents
  primary: '#F4A261',           // Golden Hour Amber — cinematic sunset
  primaryMuted: '#D4894A',      // Muted amber
  accent: '#E76F51',            // Warm coral — complementary accent

  // Text
  text: '#F1F3F5',              // Pure white
  textSecondary: '#8D99AE',     // Halide Gray — metallic silver
  textMuted: '#5C6370',         // Darker muted gray

  // Status
  success: '#22C55E',
  warning: '#F59E0B',
  overlay: 'rgba(0,0,0,0.7)',
} as const;

export const lightColors = {
  // Core
  background: '#FFFFFF',
  surface: '#F2F4F7',
  surfaceElevated: '#FFFFFF',
  border: '#D0D5DD',

  // Accents
  primary: '#E07B3A',
  primaryMuted: '#D4894A',
  accent: '#D95A3E',

  // Text
  text: '#1A1A2E',
  textSecondary: '#667085',
  textMuted: '#98A2B3',

  // Status
  success: '#22C55E',
  warning: '#F59E0B',
  overlay: 'rgba(0,0,0,0.3)',
} as const;

export const colors = darkColors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const typography = {
  title: { fontSize: 28, fontWeight: '700' as const },
  heading: { fontSize: 22, fontWeight: '600' as const },
  subheading: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 16, fontWeight: '400' as const },
  caption: { fontSize: 13, fontWeight: '400' as const },
  label: { fontSize: 12, fontWeight: '600' as const, letterSpacing: 0.5 },
} as const;

export const shadows = {
  sm: Platform.select({
    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 2 },
    android: { elevation: 2 },
    web: { boxShadow: '0 1px 3px rgba(0,0,0,0.3)' },
  }),
  md: Platform.select({
    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6 },
    android: { elevation: 4 },
    web: { boxShadow: '0 4px 12px rgba(0,0,0,0.4)' },
  }),
  lg: Platform.select({
    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 12 },
    android: { elevation: 8 },
    web: { boxShadow: '0 8px 24px rgba(0,0,0,0.5)' },
  }),
} as const;

export const layout = {
  maxContentWidth: 1200,
  tabBarHeight: Platform.select({ ios: 88, android: 64, web: 56 }) as number,
  webPadding: Platform.select({ web: 24, default: 16 }) as number,
} as const;