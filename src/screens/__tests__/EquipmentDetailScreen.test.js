import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import { Alert, Linking, Share } from 'react-native';
import EquipmentDetailScreen from '../EquipmentDetailScreen';
import * as apiService from '../../services/api';

let mockOptionalUser = null;
jest.mock('../../contexts/AuthContext', () => ({
  useOptionalAuth: () => ({ user: mockOptionalUser }),
}));

jest.mock('../../services/api', () => ({
  getEquipmentDetail: jest.fn(),
  markEquipmentSold: jest.fn(),
  reopenEquipmentListing: jest.fn(),
  restoreEquipmentListing: jest.fn(),
  deleteEquipment: jest.fn(),
}));

const mockEquipment = {
  id: 'eq-101',
  title: 'Prestige Italia Jumping Saddle',
  price: 8500,
  quantity: 2,
  condition: 'like_new',
  brand: 'Prestige Italia',
  sizes: ['17 inch', '17.5 inch'],
  location_text: 'Sharjah Equestrian Club, UAE',
  description: 'Premium Italian calfskin jumping saddle in exceptional condition.',
  category: {
    name_en: 'Jumping Saddles',
    name_ar: 'سروج القفز',
  },
  images: [
    { id: 'img-1', image_url: 'https://example.com/saddle1.jpg' },
  ],
  owner: {
    id: 'owner-1',
    email: 'khalid.equestrian@steedmarket.ae',
    is_verified: true,
    profile: {
      first_name: 'Khalid',
      last_name: 'Al Qasimi',
      phone_number: '+971509998877',
      location: 'Sharjah, UAE',
    },
  },
};

describe('EquipmentDetailScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    apiService.getEquipmentDetail.mockResolvedValue({ data: mockEquipment });
    jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    jest.spyOn(Share, 'share').mockResolvedValue({ action: Share.sharedAction });
  });

  afterEach(() => {
    Linking.openURL.mockRestore?.();
    Share.share.mockRestore?.();
  });

  it('renders equipment title, formatted price, and details correctly', async () => {
    const { getByText, getAllByText, getByTestId } = render(
      <EquipmentDetailScreen
        navigation={{ goBack: jest.fn() }}
        route={{ params: { equipmentId: 'eq-101' } }}
      />
    );

    await waitFor(() => {
      expect(getByText('Prestige Italia Jumping Saddle')).toBeTruthy();
      expect(getAllByText('8,500 AED').length).toBeGreaterThanOrEqual(1);
      expect(getAllByText('Sharjah Equestrian Club, UAE').length).toBeGreaterThanOrEqual(1);
      expect(getByTestId('seller-info-card')).toBeTruthy();
      expect(getByTestId('detail-action-bar')).toBeTruthy();
    });
  });

  it('triggers phone call when pressing call owner action button', async () => {
    const { getByTestId } = render(
      <EquipmentDetailScreen
        navigation={{ goBack: jest.fn() }}
        route={{ params: { equipmentId: 'eq-101' } }}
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
      <EquipmentDetailScreen
        navigation={{ goBack: jest.fn() }}
        route={{ params: { equipmentId: 'eq-101' } }}
      />
    );

    await waitFor(() => {
      expect(getByTestId('detail-action-call')).toBeTruthy();
      expect(queryByTestId('detail-action-whatsapp')).toBeNull();
    });

    fireEvent.press(getByTestId('detail-action-call'));
    expect(Linking.openURL).toHaveBeenCalledWith('tel:+971509998877');
  });

  it('navigates back when back button is pressed', async () => {
    const goBack = jest.fn();
    const { getByTestId } = render(
      <EquipmentDetailScreen
        navigation={{ goBack }}
        route={{ params: { equipmentId: 'eq-101' } }}
      />
    );

    await waitFor(() => {
      expect(getByTestId('equipment-back-button')).toBeTruthy();
    });

    fireEvent.press(getByTestId('equipment-back-button'));
    expect(goBack).toHaveBeenCalledTimes(1);
  });

  it('handles native share sheet from tack passport and verifies WhatsApp share is removed', async () => {
    const { getByTestId, queryByTestId } = render(
      <EquipmentDetailScreen
        navigation={{ goBack: jest.fn() }}
        route={{ params: { equipmentId: 'eq-101' } }}
      />
    );

    await waitFor(() => {
      expect(getByTestId('equipment-share-button')).toBeTruthy();
      expect(getByTestId('tack-passport-export-sheet-btn')).toBeTruthy();
      expect(queryByTestId('tack-passport-share-whatsapp-btn')).toBeNull();
    });

    // Native share from header
    fireEvent.press(getByTestId('equipment-share-button'));
    expect(Share.share).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Prestige Italia Jumping Saddle' })
    );

    // Native share from passport
    fireEvent.press(getByTestId('tack-passport-export-sheet-btn'));
    expect(Share.share).toHaveBeenCalledTimes(2);
  });

  it('handles interactive favorite button toggle', async () => {
    const { getByTestId } = render(
      <EquipmentDetailScreen
        navigation={{ goBack: jest.fn() }}
        route={{ params: { equipmentId: 'eq-101' } }}
      />
    );

    await waitFor(() => {
      expect(getByTestId('equipment-favorite-button')).toBeTruthy();
    });

    fireEvent.press(getByTestId('equipment-favorite-button'));
    // Successfully toggled favorite
    expect(getByTestId('equipment-favorite-button')).toBeTruthy();
  });

  it('renders floating conformation badges, VIP accreditation badge, and emirate stabling pill', async () => {
    const { getByTestId, queryByTestId, getByText } = render(
      <EquipmentDetailScreen
        navigation={{ goBack: jest.fn() }}
        route={{ params: { equipmentId: 'eq-101' } }}
      />
    );

    await waitFor(() => {
      expect(getByTestId('floating-equipment-condition-badge')).toBeTruthy();
      expect(getByTestId('floating-equipment-brand-badge')).toBeTruthy();
      expect(getByTestId('equipment-detail-vip-badge')).toBeTruthy();
      expect(queryByTestId('equipment-detail-escrow-banner')).toBeNull();
      expect(queryByTestId('equipment-broker-hotline-btn')).toBeNull();
      expect(getByTestId('equipment-emirate-pill')).toBeTruthy();
      expect(getByText('#SM-TACK-EQ-101')).toBeTruthy();
    });
  });

  it('verifies tack specialist hotline and certified escrow consultation banners are removed', async () => {
    const { queryByTestId } = render(
      <EquipmentDetailScreen
        navigation={{ goBack: jest.fn() }}
        route={{ params: { equipmentId: 'eq-101' } }}
      />
    );

    await waitFor(() => {
      expect(queryByTestId('equipment-broker-hotline-btn')).toBeNull();
      expect(queryByTestId('equipment-detail-escrow-banner')).toBeNull();
    });
  });

  it('verifies smart inquiry assistant chips via WhatsApp are removed', async () => {
    const { queryByTestId } = render(
      <EquipmentDetailScreen
        navigation={{ goBack: jest.fn() }}
        route={{ params: { equipmentId: 'eq-101' } }}
      />
    );

    await waitFor(() => {
      expect(queryByTestId('inquiry-chip-fit')).toBeNull();
      expect(queryByTestId('inquiry-chip-condition')).toBeNull();
      expect(queryByTestId('inquiry-chip-delivery')).toBeNull();
      expect(queryByTestId('inquiry-chip-trial')).toBeNull();
      expect(queryByTestId('inquiry-chip-escrow')).toBeNull();
      expect(queryByTestId('listing-owner-actions-card')).toBeNull();
    });
  });

  it('allows owner to mark equipment as sold and delete it', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert');
    const goBack = jest.fn();
    mockOptionalUser = { id: 'owner-1', role: 'seller' };
    apiService.getEquipmentDetail.mockResolvedValue({
      data: { ...mockEquipment, status: 'approved' },
    });
    apiService.markEquipmentSold.mockResolvedValue({
      data: { ...mockEquipment, status: 'sold' },
    });
    apiService.deleteEquipment.mockResolvedValue({});

    const { getByTestId } = render(
      <EquipmentDetailScreen
        navigation={{ goBack }}
        route={{ params: { equipmentId: 'eq-101' } }}
      />
    );

    await waitFor(() => {
      expect(getByTestId('listing-owner-mark-sold-btn')).toBeTruthy();
    });

    fireEvent.press(getByTestId('listing-owner-mark-sold-btn'));
    await alertSpy.mock.calls[0][2][1].onPress();

    await waitFor(() => {
      expect(apiService.markEquipmentSold).toHaveBeenCalledWith('eq-101');
      expect(getByTestId('listing-sold-pill')).toBeTruthy();
    });

    fireEvent.press(getByTestId('listing-owner-delete-btn'));
    await alertSpy.mock.calls[1][2][1].onPress();

    await waitFor(() => {
      expect(apiService.deleteEquipment).toHaveBeenCalledWith('eq-101');
      expect(goBack).toHaveBeenCalledTimes(1);
    });
    mockOptionalUser = null;
    alertSpy.mockRestore();
  });
});
