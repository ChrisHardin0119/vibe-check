export const Colors = {
  background: '#0A0A12',
  surface: '#13131F',
  surfaceLight: '#1A1A2E',
  surfaceBorder: '#2A2A40',

  // Vibe colors
  confident: '#22C55E',
  passive: '#94A3B8',
  aggressive: '#EF4444',
  friendly: '#F59E0B',
  cold: '#3B82F6',
  desperate: '#EC4899',
  professional: '#8B5CF6',

  primary: '#A855F7',
  primaryLight: '#C084FC',
  accent: '#06B6D4',

  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',

  text: '#F1F5F9',
  textSecondary: '#94A3B8',
  textMuted: '#475569',
  white: '#FFFFFF',
  black: '#000000',
};

export const Spacing = {
  xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48,
};

export const FontSize = {
  xs: 11, sm: 13, md: 15, lg: 18, xl: 22, xxl: 28, hero: 36,
};

export const BorderRadius = {
  sm: 8, md: 12, lg: 16, xl: 24, full: 999,
};

export type VibeTone = 'confident' | 'passive' | 'aggressive' | 'friendly' | 'cold' | 'desperate' | 'professional';

export const vibeConfig: Record<VibeTone, { label: string; color: string; emoji: string }> = {
  confident: { label: 'Confident', color: Colors.confident, emoji: '💪' },
  passive: { label: 'Passive', color: Colors.passive, emoji: '😐' },
  aggressive: { label: 'Aggressive', color: Colors.aggressive, emoji: '😤' },
  friendly: { label: 'Friendly', color: Colors.friendly, emoji: '😊' },
  cold: { label: 'Cold', color: Colors.cold, emoji: '🥶' },
  desperate: { label: 'Desperate', color: Colors.desperate, emoji: '😰' },
  professional: { label: 'Professional', color: Colors.professional, emoji: '💼' },
};

export const BETA_CODE = 'VIBEBETA2026';
