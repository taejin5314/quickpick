import { Platform } from 'react-native';

// Serif display font — Georgia on iOS, fallback on Android
export const serifFont = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' });
const serifFamily = serifFont;

export const typography = {
  // Display / brand — elegant serif
  displayXl: {
    fontFamily: serifFamily,
    fontSize: 40,
    lineHeight: 46,
    fontWeight: '400' as const,
    letterSpacing: -0.5,
  },
  displayLg: {
    fontFamily: serifFamily,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '400' as const,
    letterSpacing: -0.5,
  },
  displayMd: {
    fontFamily: serifFamily,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '400' as const,
  },
  displaySm: {
    fontFamily: serifFamily,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '400' as const,
  },

  // UI — system sans-serif
  titleLg: {
    fontSize: 18,
    fontWeight: '600' as const,
    lineHeight: 24,
    letterSpacing: -0.2,
  },
  titleMd: {
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 22,
    letterSpacing: -0.1,
  },
  titleSm: {
    fontSize: 14,
    fontWeight: '600' as const,
    lineHeight: 20,
  },
  bodyMd: {
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 22,
  },
  bodySm: {
    fontSize: 13,
    fontWeight: '400' as const,
    lineHeight: 19,
  },
  labelMd: {
    fontSize: 13,
    fontWeight: '500' as const,
    lineHeight: 18,
  },
  labelSm: {
    fontSize: 11,
    fontWeight: '500' as const,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  caption: {
    fontSize: 11,
    fontWeight: '400' as const,
    lineHeight: 15,
  },
};
