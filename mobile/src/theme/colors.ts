// Theme colors following the blueprint design system

export const lightColors = {
  background: '#FDFCFA',
  foreground: '#1A2B36',
  card: '#FEFEFE',
  cardForeground: '#1A2B36',
  primary: '#3D9970',
  primaryForeground: '#FFFFFF',
  secondary: '#F5F3EF',
  secondaryForeground: '#1A2B36',
  muted: '#EDEAE5',
  mutedForeground: '#5E7080',
  accent: '#9B59B6',
  accentForeground: '#FFFFFF',
  destructive: '#E74C3C',
  destructiveForeground: '#FFFFFF',
  border: '#E5E0D8',
  input: '#E5E0D8',
  ring: '#3D9970',
  // Priority colors
  priorityLow: '#2ECC71',
  priorityMedium: '#F1C40F',
  priorityHigh: '#E67E22',
  priorityUrgent: '#E74C3C',
} as const;

export const darkColors = {
  background: '#141D24',
  foreground: '#EDE9E3',
  card: '#1A252E',
  cardForeground: '#E8E3DC',
  primary: '#40C090',
  primaryForeground: '#121C24',
  secondary: '#1E2A34',
  secondaryForeground: '#E8E3DC',
  muted: '#252F38',
  mutedForeground: '#9E968C',
  accent: '#B07CC6',
  accentForeground: '#FFFFFF',
  destructive: '#D9534F',
  destructiveForeground: '#FFFFFF',
  border: '#2D3840',
  input: '#2D3840',
  ring: '#40C090',
  // Priority colors
  priorityLow: '#27AE60',
  priorityMedium: '#F39C12',
  priorityHigh: '#D35400',
  priorityUrgent: '#C0392B',
} as const;

export type ColorScheme = typeof lightColors;
export type ColorKey = keyof ColorScheme;
