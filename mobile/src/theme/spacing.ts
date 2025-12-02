// Spacing system following 8-point grid from blueprint

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
} as const;

// Common layout values
export const layout = {
  screenPaddingHorizontal: 16,
  screenPaddingVertical: 16,
  cardPadding: 16,
  cardBorderRadius: 12,
  buttonHeight: 48,
  inputHeight: 48,
  tabBarHeight: 49, // iOS standard
  headerHeight: 44,
  minTouchTarget: 44, // Minimum touch target size for accessibility
} as const;

// Border radius tokens
export const borderRadius = {
  none: 0,
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
} as const;

export type SpacingKey = keyof typeof spacing;
export type BorderRadiusKey = keyof typeof borderRadius;
