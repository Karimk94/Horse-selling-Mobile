import React from 'react';
import { StyleSheet, Platform } from 'react-native';

export const DUBAI_FONTS = {
  regular: 'Dubai-Regular',
  medium: 'Dubai-Medium',
  bold: 'Dubai-Bold',
  light: 'Dubai-Light',
};

export const getDubaiFontFamily = (fontWeight) => {
  if (!fontWeight) return DUBAI_FONTS.regular;
  const weight = String(fontWeight).toLowerCase();
  if (['700', '800', '900', 'bold', 'bolder'].includes(weight)) {
    return DUBAI_FONTS.bold;
  }
  if (['500', '600', 'semibold', 'medium'].includes(weight)) {
    return DUBAI_FONTS.medium;
  }
  if (['100', '200', '300', 'light'].includes(weight)) {
    return DUBAI_FONTS.light;
  }
  return DUBAI_FONTS.regular;
};

// 1. Intercept StyleSheet.create to inject Dubai font family for any text-like styles
const originalCreate = StyleSheet.create;
if (!StyleSheet.__isDubaiPatched) {
  StyleSheet.create = (styles) => {
    if (!styles || typeof styles !== 'object') {
      return originalCreate(styles);
    }
    const processed = {};
    for (const key of Object.keys(styles)) {
      const rule = styles[key];
      if (rule && typeof rule === 'object' && !Array.isArray(rule)) {
        if (
          !rule.fontFamily &&
          (rule.fontSize !== undefined ||
            rule.lineHeight !== undefined ||
            rule.fontWeight !== undefined ||
            rule.letterSpacing !== undefined ||
            rule.textAlign !== undefined ||
            rule.textTransform !== undefined)
        ) {
          processed[key] = {
            fontFamily: getDubaiFontFamily(rule.fontWeight),
            ...rule,
          };
        } else {
          processed[key] = rule;
        }
      } else {
        processed[key] = rule;
      }
    }
    return originalCreate(processed);
  };
  StyleSheet.__isDubaiPatched = true;
}

// 2. Wrap Text and TextInput component exports
let RN;
try {
  RN = require('react-native');
} catch (e) {
  RN = null;
}

if (RN) {
  try {
    const TextModule = require('react-native/Libraries/Text/Text');
    const OriginalText = TextModule.default;
    if (OriginalText && !OriginalText.__isDubaiWrapped) {
      const DubaiText = React.forwardRef((props, ref) => {
        const flatStyle = StyleSheet.flatten(props.style);
        if (flatStyle && flatStyle.fontFamily) {
          return React.createElement(OriginalText, { ...props, ref });
        }
        const fontFamily = getDubaiFontFamily(flatStyle?.fontWeight);
        return React.createElement(OriginalText, {
          ...props,
          ref,
          style: [{ fontFamily }, props.style],
        });
      });
      DubaiText.displayName = 'Text';
      DubaiText.__isDubaiWrapped = true;
      TextModule.default = DubaiText;
      try {
        Object.defineProperty(RN, 'Text', {
          configurable: true,
          enumerable: true,
          get: () => DubaiText,
        });
      } catch {}
    }
  } catch (err) {
    // Graceful fallback if internal path differs
  }

  try {
    const TextInputModule = require('react-native/Libraries/Components/TextInput/TextInput');
    const OriginalTextInput = TextInputModule.default;
    if (OriginalTextInput && !OriginalTextInput.__isDubaiWrapped) {
      const DubaiTextInput = React.forwardRef((props, ref) => {
        const flatStyle = StyleSheet.flatten(props.style);
        if (flatStyle && flatStyle.fontFamily) {
          return React.createElement(OriginalTextInput, { ...props, ref });
        }
        const fontFamily = getDubaiFontFamily(flatStyle?.fontWeight);
        return React.createElement(OriginalTextInput, {
          ...props,
          ref,
          style: [{ fontFamily }, props.style],
        });
      });
      DubaiTextInput.displayName = 'TextInput';
      DubaiTextInput.__isDubaiWrapped = true;
      TextInputModule.default = DubaiTextInput;
      try {
        Object.defineProperty(RN, 'TextInput', {
          configurable: true,
          enumerable: true,
          get: () => DubaiTextInput,
        });
      } catch {}
    }
  } catch (err) {
    // Graceful fallback if internal path differs
  }
}

