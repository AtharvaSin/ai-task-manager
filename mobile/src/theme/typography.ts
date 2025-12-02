// Typography system following the blueprint design

export const fontWeights = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export const typography = {
  display: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: fontWeights.bold,
  },
  title1: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: fontWeights.bold,
  },
  title2: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: fontWeights.semibold,
  },
  title3: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: fontWeights.semibold,
  },
  headline: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: fontWeights.semibold,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: fontWeights.regular,
  },
  callout: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: fontWeights.regular,
  },
  subhead: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: fontWeights.regular,
  },
  footnote: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: fontWeights.regular,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: fontWeights.regular,
  },
  caption2: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: fontWeights.regular,
  },
} as const;

export type TypographyVariant = keyof typeof typography;
