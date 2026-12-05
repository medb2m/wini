export const colors = {
  primary: '#d90429',
  primaryDark: '#9f001d',
  primarySoft: '#fff0f0',
  primaryBorder: '#f3b8c1',
  background: '#fff7f7',
  surface: '#ffffff',
  surfaceSecondary: '#f8f9fb',
  text: '#1f1f2e',
  textSecondary: '#66667a',
  textMuted: '#8e8e9c',
  border: '#ececf1',
  success: '#d90429',
  warning: '#8f0000',
  danger: '#6b7280',
  white: '#ffffff',
} as const;

export const statusColors = {
  open: '#16a34a',
  onDuty: '#ea8a00',
  closed: '#6b7280',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  full: 999,
} as const;

export const typography = {
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  headline: {
    fontSize: 18,
    fontWeight: '800',
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
  },
} as const;

export const shadows = {
  card: {
    shadowColor: '#1f1f2e',
    shadowOpacity: 0.07,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
} as const;
