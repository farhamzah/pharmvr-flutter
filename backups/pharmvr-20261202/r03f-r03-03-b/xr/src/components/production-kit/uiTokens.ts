export const vrUiTokens = {
  colors: {
    panelBg: '#0f172a',
    panelBgSoft: '#132238',
    panelElevated: '#192d48',
    panelBorder: '#2b445f',
    panelGlow: '#22d3ee',
    cyanAccent: '#22d3ee',
    textPrimary: '#f8fafc',
    textSecondary: '#b8c7d9',
    textMuted: '#64748b',
    success: '#34d399',
    warning: '#fbbf24',
    danger: '#f87171',
    muted: '#64748b',
    amberBgSubtle: '#2d2410',
  },
  typography: {
    title: 0.046,
    subtitle: 0.03,
    body: 0.028,
    label: 0.024,
    caption: 0.022,
    micro: 0.018,
  },
  spacing: {
    xs: 0.035,
    sm: 0.06,
    md: 0.1,
    lg: 0.16,
    panel: 0.12,
  },
  radius: {
    sm: 0.014,
    md: 0.026,
    lg: 0.038,
  },
  panelSizes: {
    primary: { width: 1.58, height: 0.88 },
    secondary: { width: 1.28, height: 0.62 },
    monitor: { width: 1.08, height: 0.82 },
    checklist: { width: 1.08, height: 0.96 },
    compact: { width: 0.88, height: 0.42 },
    hmi: { width: 0.54, height: 0.44 },
    micro: { width: 0.62, height: 0.14 },
    badge: { width: 0.34, height: 0.1 },
  },
} as const;

export type VrUiAccent = 'cyan' | 'green' | 'yellow' | 'red' | 'none';

export const getAccentColor = (accent: VrUiAccent = 'cyan') => {
  if (accent === 'green') return vrUiTokens.colors.success;
  if (accent === 'yellow') return vrUiTokens.colors.warning;
  if (accent === 'red') return vrUiTokens.colors.danger;
  if (accent === 'none') return vrUiTokens.colors.panelBorder;
  return vrUiTokens.colors.cyanAccent;
};
