import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Linking, StyleSheet } from 'react-native';
import HorseDetailScreen from '../HorseDetailScreen';

jest.mock('../../services/api', () => ({
  isFavorite: jest.fn().mockResolvedValue({ data: { is_favorite: false } }),
  deleteHorseListing: jest.fn().mockResolvedValue({}),
  getOffers: jest.fn().mockResolvedValue({ data: [] }),
  createOffer: jest.fn().mockResolvedValue({}),
  getFavorites: jest.fn().mockResolvedValue({ data: [] }),
  addFavorite: jest.fn().mockResolvedValue({}),
  removeFavorite: jest.fn().mockResolvedValue({}),
}));


jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  SafeAreaView: ({ children }) => require('react').createElement(require('react-native').View, null, children),
}));

jest.mock('@react-navigation/native', () => ({
  useFocusEffect: jest.fn(),
}));

jest.mock('../../contexts/AuthContext', () => ({
  useAuth: () => ({ isAuthenticated: true }),
}));

jest.mock('../../contexts/LanguageContext', () => ({
  useLanguage: () => ({
    isRTL: false,
    language: 'ar',
    t: (key) => key,
  }),
}));

describe('HorseDetailScreen seller actions', () => {
  it('renders Call and Make Offer buttons, and seller info', () => {
    const screen = render(
      <HorseDetailScreen
        navigation={{ goBack: jest.fn(), navigate: jest.fn() }}
        route={{
          params: {
            horse: {
              id: 'horse-1',
              title: 'Arabian horse',
              price: 12000,
              breed: 'Arabian',
              gender: 'mare',
              images: [],
              status: 'approved',
              owner: {
                email: 'seller@example.com',
                phone_number: '+00971 50 123 4567',
                is_verified: true,
                profile: { first_name: 'Amira', last_name: 'Saleh', location: 'Dubai' },
              },
            },
          },
        }}
      />
    );

    const callButton = screen.getByTestId('horse-call-seller-button');
    const offerButton = screen.getByTestId('horse-make-offer-button');
    expect(screen.queryByTestId('horse-whatsapp-seller-button')).toBeNull();
    const emailAction = screen.getByTestId('seller-email-action');
    const footerStyle = StyleSheet.flatten(screen.getByTestId('horse-detail-footer').props.style);

    expect(footerStyle.paddingHorizontal).toBe(16);
    expect(screen.getByText('callSeller')).toBeTruthy();
    expect(screen.getByText('makeOffer')).toBeTruthy();
    expect(screen.getByText('seller@example.com')).toBeTruthy();
    expect(screen.getByText('Amira Saleh')).toBeTruthy();
    expect(screen.getByText('verified')).toBeTruthy();
    expect(screen.getByText('Dubai')).toBeTruthy();

    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue();
    fireEvent.press(callButton);
    expect(openURL).toHaveBeenLastCalledWith('tel:+971501234567');

    fireEvent.press(emailAction);
    expect(openURL).toHaveBeenLastCalledWith('mailto:seller@example.com?subject=Arabian%20horse');
    openURL.mockRestore();
  });

  it('verifies WhatsApp inquiry assistant is removed in detail screen', () => {
    const screen = render(
      <HorseDetailScreen
        navigation={{ goBack: jest.fn(), navigate: jest.fn() }}
        route={{
          params: {
            horse: {
              id: 'horse-42',
              title: 'Desert Wind',
              price: 45000,
              breed: 'Arabian',
              gender: 'stallion',
              images: [],
              status: 'approved',
              owner: {
                email: 'breeder@example.com',
                phone_number: '+971 55 999 8888',
                is_verified: true,
                profile: { first_name: 'Rashid', last_name: 'Al Maktoum', location: 'Abu Dhabi' },
              },
            },
          },
        }}
      />
    );

    expect(screen.queryByText('inquiryAssistantTitle')).toBeNull();
    expect(screen.queryByTestId('inquiry-chip-trial')).toBeNull();
    expect(screen.queryByTestId('inquiry-chip-vet')).toBeNull();
    expect(screen.queryByTestId('inquiry-chip-video')).toBeNull();
    expect(screen.queryByTestId('inquiry-chip-transport')).toBeNull();
  });

  it('renders back button, share button, and floating conformation badges over media', () => {
    const mockGoBack = jest.fn();
    const { Share } = require('react-native');
    const shareSpy = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' });

    const screen = render(
      <HorseDetailScreen
        navigation={{ goBack: mockGoBack, navigate: jest.fn() }}
        route={{
          params: {
            horse: {
              id: 'horse-99',
              title: 'Desert Falcon',
              price: 75000,
              breed: 'Arabian',
              gender: 'stallion',
              age: 5,
              height: 154,
              images: [{ id: 1, image_url: 'https://example.com/horse1.jpg' }],
              status: 'approved',
              owner: {
                phone_number: '+971 50 123 4567',
              },
            },
          },
        }}
      />
    );

    const backButton = screen.getByTestId('horse-detail-back-button');
    expect(backButton).toBeTruthy();
    fireEvent.press(backButton);
    expect(mockGoBack).toHaveBeenCalledTimes(1);

    const shareButton = screen.getByTestId('horse-detail-share-button');
    expect(shareButton).toBeTruthy();
    fireEvent.press(shareButton);
    expect(shareSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Desert Falcon',
        message: expect.stringContaining('Desert Falcon'),
      })
    );

    expect(screen.getByTestId('horse-detail-vip-badge')).toBeTruthy();
    expect(screen.getAllByText('Desert Falcon').length).toBeGreaterThan(0);

    shareSpy.mockRestore();
  });

  it('handles passport sharing via native share sheet and ensures WhatsApp share is removed', async () => {
    const { Share } = require('react-native');
    const shareSpy = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' });

    const screen = render(
      <HorseDetailScreen
        navigation={{ goBack: jest.fn(), navigate: jest.fn() }}
        route={{
          params: {
            horse: {
              id: 'horse-55',
              title: 'Silver Star',
              price: 60000,
              breed: 'Thoroughbred',
              gender: 'mare',
              age: 4,
              images: [],
              status: 'approved',
              owner: {
                phone_number: '+971 52 111 2222',
              },
            },
          },
        }}
      />
    );

    expect(screen.queryByTestId('passport-share-whatsapp-btn')).toBeNull();

    const exportBtn = screen.getByTestId('passport-export-sheet-btn');
    fireEvent.press(exportBtn);
    expect(shareSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Silver Star',
        message: expect.stringContaining('Silver Star'),
      })
    );

    shareSpy.mockRestore();
  });

  it('ensures inquiry presets with WhatsApp are removed', () => {
    const screen = render(
      <HorseDetailScreen
        navigation={{ goBack: jest.fn(), navigate: jest.fn() }}
        route={{
          params: {
            horse: {
              id: 'horse-77',
              title: 'Al Noor',
              price: 85000,
              breed: 'Arabian',
              gender: 'gelding',
              images: [],
              status: 'approved',
              owner: {
                phone_number: '+971 50 333 4444',
              },
            },
          },
        }}
      />
    );

    expect(screen.queryByTestId('inquiry-chip-vet')).toBeNull();
    expect(screen.queryByTestId('inquiry-chip-video')).toBeNull();
    expect(screen.queryByTestId('inquiry-chip-transport')).toBeNull();
  });

  it('renders VIP accreditation badge and verifies hotline button is removed', () => {
    const screen = render(
      <HorseDetailScreen
        navigation={{ goBack: jest.fn(), navigate: jest.fn() }}
        route={{
          params: {
            horse: {
              id: 'horse-101',
              title: 'Kahil Al Shaqab',
              price: 250000,
              breed: 'Arabian',
              gender: 'stallion',
              images: [],
              status: 'approved',
              owner: {
                phone_number: '+971 50 111 9999',
              },
            },
          },
        }}
      />
    );

    expect(screen.getByTestId('horse-detail-vip-badge')).toBeTruthy();
    expect(screen.queryByTestId('horse-detail-broker-hotline-btn')).toBeNull();
  });

  it('verifies certified equine escrow ribbon is removed', () => {
    const screen = render(
      <HorseDetailScreen
        navigation={{ goBack: jest.fn(), navigate: jest.fn() }}
        route={{
          params: {
            horse: {
              id: 'horse-102',
              title: 'Dubai Millennium',
              price: 320000,
              breed: 'Thoroughbred',
              gender: 'stallion',
              images: [],
              status: 'approved',
              owner: {
                phone_number: '+971 50 222 8888',
              },
            },
          },
        }}
      />
    );

    expect(screen.queryByTestId('horse-detail-escrow-banner')).toBeNull();
  });

  it('verifies escrow and vet inquiry presets via WhatsApp are removed', () => {
    const screen = render(
      <HorseDetailScreen
        navigation={{ goBack: jest.fn(), navigate: jest.fn() }}
        route={{
          params: {
            horse: {
              id: 'horse-103',
              title: 'Marwan Star',
              price: 180000,
              breed: 'Arabian',
              gender: 'colt',
              images: [],
              status: 'approved',
              owner: {
                phone_number: '+971 50 555 7777',
              },
            },
          },
        }}
      />
    );

    expect(screen.queryByTestId('inquiry-chip-escrow')).toBeNull();
  });
});
