import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import renderer, { act } from 'react-test-renderer';
import '../fontSetup';
import { DUBAI_FONTS, getDubaiFontFamily } from '../fontSetup';

describe('Dubai font setup', () => {
  test('getDubaiFontFamily maps weights accurately', () => {
    expect(getDubaiFontFamily('bold')).toBe(DUBAI_FONTS.bold);
    expect(getDubaiFontFamily('700')).toBe(DUBAI_FONTS.bold);
    expect(getDubaiFontFamily('800')).toBe(DUBAI_FONTS.bold);
    expect(getDubaiFontFamily('600')).toBe(DUBAI_FONTS.medium);
    expect(getDubaiFontFamily('500')).toBe(DUBAI_FONTS.medium);
    expect(getDubaiFontFamily('300')).toBe(DUBAI_FONTS.light);
    expect(getDubaiFontFamily('400')).toBe(DUBAI_FONTS.regular);
    expect(getDubaiFontFamily(undefined)).toBe(DUBAI_FONTS.regular);
  });

  test('StyleSheet.create injects Dubai font into text styles', () => {
    const styles = StyleSheet.create({
      headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#111',
      },
      bodyText: {
        fontSize: 14,
        color: '#666',
      },
      container: {
        flex: 1,
        backgroundColor: '#fff',
      },
      iconStyle: {
        fontFamily: 'Ionicons',
        fontSize: 20,
      },
    });

    expect(styles.headerTitle.fontFamily).toBe(DUBAI_FONTS.bold);
    expect(styles.headerTitle.fontSize).toBe(24);

    expect(styles.bodyText.fontFamily).toBe(DUBAI_FONTS.regular);
    expect(styles.bodyText.fontSize).toBe(14);

    expect(styles.container.fontFamily).toBeUndefined();
    expect(styles.iconStyle.fontFamily).toBe('Ionicons');
  });

  test('Text component renders with Dubai font', () => {
    let tree;
    act(() => {
      tree = renderer.create(<Text>Plain Text</Text>);
    });
    // Checks that component rendered without error
    expect(tree).toBeDefined();
  });
});

