export const COLORS = {
  primary: '#0F3826',
  primaryLight: '#1F5A3F',
  primaryDark: '#092217',
  accent: '#C5A059',
  accentLight: '#EADBBF',
  accentDark: '#9C7736',
  background: '#FAF8F5',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  text: '#121614',
  textSecondary: '#5C6560',
  textLight: '#9CA3AF',
  border: '#EBE7E0',
  borderLight: '#F4EFE8',
  error: '#DC2626',
  errorLight: '#FEE2E2',
  success: '#15803D',
  successLight: '#DCFCE7',
  warning: '#D97706',
  warningLight: '#FEF3C7',
  overlay: 'rgba(0,0,0,0.45)',
  favorite: '#EF4444',
  price: '#0F3826',
  badge: '#FEF8EE',
  badgeText: '#B45309',
  skeleton: '#EAE6E0',
  skeletonHighlight: '#F5F2ED',
  inputBg: '#F3F0EA',
  inputBgFocused: '#EDE9E1',
  white: '#FFFFFF',
  black: '#000000',
  gradientStart: '#0F3826',
  gradientEnd: '#1F5A3F',
  shimmer: '#EAE6E0',
  goldBadge: '#FEF8EE',
  goldBadgeText: '#B45309',
  vetVerifiedBadge: '#ECFDF5',
  vetVerifiedText: '#047857',
  videoBadge: '#0F3826',
  videoBadgeText: '#FFFFFF',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const FONT_FAMILY = {
  regular: 'Dubai-Regular',
  medium: 'Dubai-Medium',
  bold: 'Dubai-Bold',
  light: 'Dubai-Light',
};

export const FONTS = {
  h1: { fontFamily: FONT_FAMILY.bold, fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  h2: { fontFamily: FONT_FAMILY.bold, fontSize: 22, fontWeight: '700', letterSpacing: -0.3 },
  h3: { fontFamily: FONT_FAMILY.medium, fontSize: 18, fontWeight: '600' },
  body: { fontFamily: FONT_FAMILY.regular, fontSize: 15, fontWeight: '400', lineHeight: 22 },
  bodySmall: { fontFamily: FONT_FAMILY.regular, fontSize: 13, fontWeight: '400', lineHeight: 18 },
  caption: { fontFamily: FONT_FAMILY.medium, fontSize: 11, fontWeight: '500', letterSpacing: 0.5, textTransform: 'uppercase' },
  button: { fontFamily: FONT_FAMILY.bold, fontSize: 16, fontWeight: '600' },
  price: { fontFamily: FONT_FAMILY.bold, fontSize: 20, fontWeight: '800' },
  priceSm: { fontFamily: FONT_FAMILY.bold, fontSize: 16, fontWeight: '700' },
};

export const SHADOWS = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  cardHover: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 5,
  },
  soft: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
  },
  tabBar: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 8,
  },
};
