import React from 'react';
import { Image, StyleSheet } from 'react-native';
import { COLORS } from '../config/theme';

const BRAND_LOGO = require('../../assets/logo.png');
const BRAND_LOGO_OUTLINE = require('../../assets/logo-outline.png');

/** Renders the SteedMarket horse mark, optionally as a white-line outline variant (`outlined`). */
export default function BrandMark({
  size = 32,
  color,
  tintColor,
  outlined = false,
  style,
  resizeMode = 'contain',
}) {
  // If an explicit light/white tint is desired (e.g. active tab), use it; otherwise show natural logo colors
  const activeTint =
    tintColor ||
    (color &&
      color !== COLORS.primary &&
      color !== '#0F3826' &&
      color !== '#0f3826' &&
      color !== '#1B4332' &&
      color !== '#1b4332'
      ? color
      : undefined);

  return (
    <Image
      source={outlined ? BRAND_LOGO_OUTLINE : BRAND_LOGO}
      style={[
        {
          width: size,
          height: size,
        },
        activeTint ? { tintColor: activeTint } : null,
        style,
      ]}
      resizeMode={resizeMode}
      accessibilityRole="image"
      accessibilityLabel="SteedMarket Logo"
    />
  );
}

