import { Platform, ViewStyle } from 'react-native';

// iOS shadow specifications from blueprint
export const iosShadows = {
  none: {},
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
  },
} as const;

// Android elevation values
export const androidElevation = {
  none: 0,
  sm: 2,
  md: 4,
  lg: 8,
  xl: 12,
} as const;

export type ShadowKey = keyof typeof iosShadows;

// Platform-aware shadow function
export const getShadow = (level: ShadowKey): ViewStyle => {
  if (Platform.OS === 'ios') {
    return iosShadows[level] as ViewStyle;
  }
  return { elevation: androidElevation[level] };
};
