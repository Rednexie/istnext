export const Brand = {
  primary: '#a374ff',
  hover: '#b996ff',
  glow: '#8b5cf6',
  success: '#22c55e',
  warning: '#f59e0b',
  danger: '#ef4444',
};

export default {
  light: {
    text: '#1e1b2e',
    muted: '#737180',
    background: '#f7f6fc',
    card: '#ffffff',
    border: 'rgba(163, 116, 255, 0.22)',
    tint: Brand.glow,
    tabIconDefault: '#94a3b8',
    tabIconSelected: Brand.glow,
  },
  dark: {
    text: '#e2e8f0',
    muted: '#8f91a3',
    background: '#0b0b14',
    card: '#12121f',
    border: 'rgba(163, 116, 255, 0.18)',
    tint: Brand.primary,
    tabIconDefault: '#64748b',
    tabIconSelected: Brand.primary,
  },
};
