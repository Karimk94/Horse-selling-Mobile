import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import { Alert, Linking, Share } from 'react-native';
import RiderGearDetailScreen from '../RiderGearDetailScreen';
import * as apiService from '../../services/api';

let mockOptionalUser = null;
jest.mock('../../contexts/AuthContext', () => ({
  useOptionalAuth: () => ({ user: mockOptionalUser }),
}));

jest.mock('../../services/api', () => ({
  getRiderGearDetail: jest.fn(),
  markRiderGearSold: jest.fn(),
  reopenRiderGearListing: jest.fn(),
  restoreRiderGearListing: jest.fn(),
  deleteRiderGear: jest.fn(),
}));

const mockRiderGear = {
  id: 'rg-202',
  title: 'Samshield Shadowmatt Riding Helmet',
  price: 2400,
  quantity: 3,
  gender: 'unisex',
  brand: 'Samshield',
  sizes: ['56cm', '57cm'],
  location_text: 'Dubai Polo & Equestrian Club, UAE',
  description: 'Premium safety certified riding helmet with luxury airflow ventilation.',
  category: {
    name_en: 'Riding Helmets',
    name_ar: 'خوذات الفروسية',
  },
  images: [
    { id: 'img-1', image_url: 'https://example.com/helmet.jpg' },
  ],
  owner: {
    id: 'owner-2',
    email: 'mubarak.rider@steedmarket.ae',
    is_verified: true,
    profile: {
      first_name: 'Mubarak',
      last_name: 'Al Ketbi',
      phone_number: '+971508887766',
      location: 'Dubai, UAE',
    },
  },
};

describe('RiderGearDetailScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    apiService.getRiderGearDetail.mockResolvedValue({ data: mockRiderGear });
    jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    jest.spyOn(Share, 'share').mockResolvedValue({ action: Share.sharedAction });
  });

  afterEach(() => {
    Linking.openURL.mockRestore?.();
    Share.share.mockRestore?.();
  });

  it('renders rider gear title, formatted price, and details correctly', async () => {
    const { getByText, getAllByText, getByTestId } = render(
      <RiderGearDetailScreen
        navigation={{ goBack: jest.fn() }}
        route={{ params: { riderGearId: 'rg-202' } }}
      />
    );

    await waitFor(() => {
      expect(getByText('Samshield Shadowmatt Riding Helmet')).toBeTruthy();
      expect(getAllByText('2,400 AED').length).toBeGreaterThanOrEqual(1);
      expect(getAllByText('Dubai Polo & Equestrian Club, UAE').length).toBeGreaterThanOrEqual(1);
      expect(getByTestId('seller-info-card')).toBeTruthy();
      expect(getByTestId('detail-action-bar')).toBeTruthy();
    });
  });

  it('triggers phone call when pressing call owner action button', async () => {
    const { getByTestId } = render(
      <RiderGearDetailScreen
        navigation={{ goBack: jest.fn() }}
        route={{ params: { riderGearId: 'rg-202' } }}
      />
    );

    await waitFor(() => {
      expect(getByTestId('detail-action-call')).toBeTruthy();
    });

    fireEvent.press(getByTestId('detail-action-call'));
    expect(Linking.openURL).toHaveBeenCalledWith(expect.stringContaining('tel:'));
  });

  it('verifies WhatsApp action button is removed and calls phone action button', async () => {
    const { getByTestId, queryByTestId } = render(
      <RiderGearDetailScreen
        navigation={{ goBack: jest.fn() }}
        route={{ params: { riderGearId: 'rg-202' } }}
      />
    );

    await waitFor(() => {
      expect(getByTestId('detail-action-call')).toBeTruthy();
      expect(queryByTestId('detail-action-whatsapp')).toBeNull();
    });

    fireEvent.press(getByTestId('detail-action-call'));
    expect(Linking.openURL).toHaveBeenCalledWith(expect.stringContaining('tel:'));
  });

  it('navigates back when back button is pressed', async () => {
    const goBack = jest.fn();
    const { getByTestId } = render(
      <RiderGearDetailScreen
        navigation={{ goBack }}
        route={{ params: { riderGearId: 'rg-202' } }}
      />
    );

    await waitFor(() => {
      expect(getByTestId('rider-gear-back-button')).toBeTruthy();
    });

    fireEvent.press(getByTestId('rider-gear-back-button'));
    expect(goBack).toHaveBeenCalledTimes(1);
  });

  it('handles native share sheet from rider gear passport and verifies WhatsApp share is removed', async () => {
    const { getByTestId, queryByTestId } = render(
      <RiderGearDetailScreen
        navigation={{ goBack: jest.fn() }}
        route={{ params: { riderGearId: 'rg-202' } }}
      />
    );

    await waitFor(() => {
      expect(getByTestId('ridergear-passport-export-sheet-btn')).toBeTruthy();
      expect(queryByTestId('ridergear-passport-share-whatsapp-btn')).toBeNull();
    });

    fireEvent.press(getByTestId('rider-gear-share-button'));
    expect(Share.share).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Samshield Shadowmatt Riding Helmet' })
    );

    fireEvent.press(getByTestId('ridergear-passport-export-sheet-btn'));
    expect(Share.share).toHaveBeenCalled();
  });

  it('handles interactive favorite button toggle', async () => {
    const { getByTestId } = render(
      <RiderGearDetailScreen
        navigation={{ goBack: jest.fn() }}
        route={{ params: { riderGearId: 'rg-202' } }}
      />
    );

    await waitFor(() => {
      expect(getByTestId('rider-gear-favorite-button')).toBeTruthy();
    });

    fireEvent.press(getByTestId('rider-gear-favorite-button'));
  });

  it('renders floating conformation badges, VIP accreditation badge, and emirate location pill', async () => {
    const { getByTestId, queryByTestId } = render(
      <RiderGearDetailScreen
        navigation={{ goBack: jest.fn() }}
        route={{ params: { riderGearId: 'rg-202' } }}
      />
    );

    await waitFor(() => {
      expect(getByTestId('floating-ridergear-gender-badge')).toBeTruthy();
      expect(getByTestId('floating-ridergear-brand-badge')).toBeTruthy();
      expect(getByTestId('ridergear-detail-vip-badge')).toBeTruthy();
      expect(queryByTestId('ridergear-detail-escrow-banner')).toBeNull();
      expect(queryByTestId('ridergear-broker-hotline-btn')).toBeNull();
      expect(getByTestId('rider-gear-location-pill')).toBeTruthy();
    });
  });

  it('verifies safety specialist hotline and certified escrow consultation banners are removed', async () => {
    const { queryByTestId } = render(
      <RiderGearDetailScreen
        navigation={{ goBack: jest.fn() }}
        route={{ params: { riderGearId: 'rg-202' } }}
      />
    );

    await waitFor(() => {
      expect(queryByTestId('ridergear-broker-hotline-btn')).toBeNull();
      expect(queryByTestId('ridergear-detail-escrow-banner')).toBeNull();
    });
  });

  it('verifies smart inquiry assistant chips via WhatsApp are removed', async () => {
    const { queryByTestId } = render(
      <RiderGearDetailScreen
        navigation={{ goBack: jest.fn() }}
        route={{ params: { riderGearId: 'rg-202' } }}
      />
    );

    await waitFor(() => {
      expect(queryByTestId('inquiry-chip-fit')).toBeNull();
      expect(queryByTestId('inquiry-chip-safety')).toBeNull();
      expect(queryByTestId('inquiry-chip-delivery')).toBeNull();
      expect(queryByTestId('inquiry-chip-fitting')).toBeNull();
      expect(queryByTestId('inquiry-chip-escrow')).toBeNull();
    });
  });

  it('allows admin to reopen sold rider gear listing', async () => {
    mockOptionalUser = { id: 'admin-1', role: 'admin' };
    apiService.getRiderGearDetail.mockResolvedValue({
      data: { ...mockRiderGear, status: 'sold' },
    });
    apiService.reopenRiderGearListing.mockResolvedValue({
      data: { ...mockRiderGear, status: 'approved' },
    });

    const { getByTestId, queryByTestId } = render(
      <RiderGearDetailScreen
        navigation={{ goBack: jest.fn() }}
        route={{ params: { riderGearId: 'rg-202' } }}
      />
    );

    await waitFor(() => {
      expect(getByTestId('listing-sold-pill')).toBeTruthy();
      expect(getByTestId('listing-owner-reopen-btn')).toBeTruthy();
    });

    const { act } = require('@testing-library/react-native');
    await act(async () => {
      fireEvent.press(getByTestId('listing-owner-reopen-btn'));
    });

    await waitFor(() => {
      expect(apiService.reopenRiderGearListing).toHaveBeenCalledWith('rg-202');
      expect(queryByTestId('listing-sold-pill')).toBeNull();
    });
    mockOptionalUser = null;
  });
});
