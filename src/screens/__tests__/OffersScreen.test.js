import React from 'react';
import { Alert } from 'react-native';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import OffersScreen from '../OffersScreen';
import * as apiService from '../../services/api';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock('@react-navigation/native', () => ({
  useFocusEffect: jest.fn(),
}));

jest.mock('../../contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key) => key,
    isRTL: false,
  }),
}));

jest.mock('../../contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'seller-1' },
  }),
}));

jest.mock('../../services/api', () => ({
  getMyOffers: jest.fn(),
  getHorse: jest.fn(),
  acceptOffer: jest.fn(),
  rejectOffer: jest.fn(),
  counterOffer: jest.fn(),
  cancelOffer: jest.fn(),
  markOfferHorseSold: jest.fn(),
}));

function buildOffer(overrides = {}) {
  return {
    id: 'offer-1',
    horse_id: 'horse-1',
    horse_title: 'Comet',
    status: 'pending',
    amount: 1200,
    counter_amount: null,
    buyer_id: 'buyer-1',
    seller_id: 'seller-1',
    buyer_email: 'buyer@example.com',
    seller_email: 'seller@example.com',
    created_at: '2026-04-05T12:00:00Z',
    ...overrides,
  };
}

describe('OffersScreen', () => {
  const navigation = {
    goBack: jest.fn(),
    navigate: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    Alert.alert.mockRestore();
  });

  it('reloads offers when role and status filters change', async () => {
    apiService.getMyOffers.mockResolvedValue({
      data: { offers: [], total: 0, has_more: false },
    });

    const screen = render(<OffersScreen navigation={navigation} />);

    await waitFor(() => {
      expect(apiService.getMyOffers).toHaveBeenCalledWith('all', null, 0, 20);
      expect(screen.getByText('noOffers')).toBeTruthy();
    });

    fireEvent.press(screen.getByText('roleSeller'));

    await waitFor(() => {
      expect(apiService.getMyOffers).toHaveBeenLastCalledWith('seller', null, 0, 20);
    });

    fireEvent.press(screen.getAllByText('status_accepted').slice(-1)[0]);

    await waitFor(() => {
      expect(apiService.getMyOffers).toHaveBeenLastCalledWith('seller', 'accepted', 0, 20);
    });
  });

  it('accepts a seller action-required offer, reloads, and shows success feedback', async () => {
    apiService.getMyOffers
      .mockResolvedValueOnce({
        data: { offers: [buildOffer()], total: 1, has_more: false },
      })
      .mockResolvedValueOnce({
        data: { offers: [buildOffer({ status: 'accepted' })], total: 1, has_more: false },
      });
    apiService.acceptOffer.mockResolvedValue({});

    const screen = render(<OffersScreen navigation={navigation} />);

    await waitFor(() => {
      expect(screen.getByText('accept')).toBeTruthy();
    });

    await act(async () => {
      fireEvent.press(screen.getByText('accept'));
    });

    await waitFor(() => {
      expect(apiService.acceptOffer).toHaveBeenCalledWith('offer-1', null);
      expect(apiService.getMyOffers).toHaveBeenCalledTimes(2);
      expect(Alert.alert).toHaveBeenCalledWith('success', 'offerAccepted');
    });
  });

  it('shows backend detail when accepting an offer fails', async () => {
    apiService.getMyOffers.mockResolvedValue({
      data: { offers: [buildOffer()], total: 1, has_more: false },
    });
    apiService.acceptOffer.mockRejectedValue({
      response: {
        data: {
          detail: 'Invalid offer transition: pending -> accepted',
        },
      },
    });

    const screen = render(<OffersScreen navigation={navigation} />);

    await waitFor(() => {
      expect(screen.getByText('accept')).toBeTruthy();
    });

    await act(async () => {
      fireEvent.press(screen.getByText('accept'));
    });

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('error', 'Invalid offer transition: pending -> accepted');
    });
  });

  it('blocks counter submission when the entered amount is invalid', async () => {
    apiService.getMyOffers.mockResolvedValue({
      data: { offers: [buildOffer()], total: 1, has_more: false },
    });

    const screen = render(<OffersScreen navigation={navigation} />);

    await waitFor(() => {
      expect(screen.getByText('sendCounter')).toBeTruthy();
    });

    fireEvent.press(screen.getByText('sendCounter'));

    await waitFor(() => {
      expect(screen.getByPlaceholderText('counterAmount')).toBeTruthy();
    });

    await act(async () => {
      fireEvent.press(screen.getAllByText('sendCounter')[1]);
    });

    expect(apiService.counterOffer).not.toHaveBeenCalled();
    expect(Alert.alert).toHaveBeenCalledWith('error', 'counterAmountRequired');
  });

  it('marks an accepted seller offer as sold and reloads the list', async () => {
    apiService.getMyOffers
      .mockResolvedValueOnce({
        data: {
          offers: [buildOffer({ status: 'accepted' })],
          total: 1,
          has_more: false,
        },
      })
      .mockResolvedValueOnce({
        data: {
          offers: [buildOffer({ status: 'accepted' })],
          total: 1,
          has_more: false,
        },
      });
    apiService.markOfferHorseSold.mockResolvedValue({});

    const screen = render(<OffersScreen navigation={navigation} />);

    await waitFor(() => {
      expect(screen.getByText('markSold')).toBeTruthy();
    });

    await act(async () => {
      fireEvent.press(screen.getByText('markSold'));
    });

    await waitFor(() => {
      expect(apiService.markOfferHorseSold).toHaveBeenCalledWith('offer-1');
      expect(apiService.getMyOffers).toHaveBeenCalledTimes(2);
      expect(Alert.alert).toHaveBeenCalledWith('success', 'horseMarkedSold');
    });
  });

  it('populates counter amount using smart percentage calculation chips', async () => {
    apiService.getMyOffers.mockResolvedValue({
      data: { offers: [buildOffer({ amount: 10000 })], total: 1, has_more: false },
    });

    const screen = render(<OffersScreen navigation={navigation} />);

    await waitFor(() => {
      expect(screen.getByText('sendCounter')).toBeTruthy();
    });

    fireEvent.press(screen.getByText('sendCounter'));

    await waitFor(() => {
      expect(screen.getByTestId('counter-chip-plus10')).toBeTruthy();
    });

    fireEvent.press(screen.getByTestId('counter-chip-plus10'));

    expect(screen.getByPlaceholderText('counterAmount').props.value).toBe('11000');
  });

  it('verifies WhatsApp consultation button is removed for active offers', async () => {
    apiService.getMyOffers.mockResolvedValue({
      data: { offers: [buildOffer({ id: 'offer-wa-1', amount: 50000 })], total: 1, has_more: false },
    });

    const screen = render(<OffersScreen navigation={navigation} />);

    await waitFor(() => {
      expect(screen.queryByTestId('offer-whatsapp-button-offer-wa-1')).toBeNull();
    });
  });

  it('navigates back when back button is pressed', async () => {
    apiService.getMyOffers.mockResolvedValue({
      data: { offers: [], total: 0, has_more: false },
    });

    const screen = render(<OffersScreen navigation={navigation} />);

    await waitFor(() => {
      expect(screen.getByTestId('offers-back-button')).toBeTruthy();
    });

    fireEvent.press(screen.getByTestId('offers-back-button'));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });

  it('refreshes offers when header refresh button is pressed', async () => {
    apiService.getMyOffers.mockResolvedValue({
      data: { offers: [], total: 0, has_more: false },
    });

    const screen = render(<OffersScreen navigation={navigation} />);

    await waitFor(() => {
      expect(screen.getByTestId('offers-header-refresh-btn')).toBeTruthy();
    });

    fireEvent.press(screen.getByTestId('offers-header-refresh-btn'));

    await waitFor(() => {
      expect(apiService.getMyOffers).toHaveBeenCalledTimes(2);
    });
  });

  it('renders 4 KPI telemetry cards and navigates to HomeMain from empty state browse button', async () => {
    apiService.getMyOffers.mockResolvedValue({
      data: { offers: [], total: 0, has_more: false },
    });

    const screen = render(<OffersScreen navigation={navigation} />);

    await waitFor(() => {
      expect(screen.getByTestId('offers-summary-pending')).toBeTruthy();
      expect(screen.getByTestId('offers-summary-countered')).toBeTruthy();
      expect(screen.getByTestId('offers-summary-accepted')).toBeTruthy();
      expect(screen.getByTestId('offers-summary-total')).toBeTruthy();
      expect(screen.getByTestId('offers-empty-browse-btn')).toBeTruthy();
    });

    fireEvent.press(screen.getByTestId('offers-empty-browse-btn'));
    expect(navigation.navigate).toHaveBeenCalledWith('HomeMain');
  });

  it('filters by role and status using dedicated testID chips', async () => {
    apiService.getMyOffers.mockResolvedValue({
      data: { offers: [], total: 0, has_more: false },
    });

    const screen = render(<OffersScreen navigation={navigation} />);

    await waitFor(() => {
      expect(screen.getByTestId('offers-role-buyer')).toBeTruthy();
      expect(screen.getByTestId('offers-status-countered')).toBeTruthy();
    });

    fireEvent.press(screen.getByTestId('offers-role-buyer'));

    await waitFor(() => {
      expect(apiService.getMyOffers).toHaveBeenLastCalledWith('buyer', null, 0, 20);
    });

    fireEvent.press(screen.getByTestId('offers-status-countered'));

    await waitFor(() => {
      expect(apiService.getMyOffers).toHaveBeenLastCalledWith('buyer', 'countered', 0, 20);
    });
  });

  it('verifies header concierge button is removed', async () => {
    apiService.getMyOffers.mockResolvedValue({
      data: { offers: [], total: 0, has_more: false },
    });

    const screen = render(<OffersScreen navigation={navigation} />);

    await waitFor(() => {
      expect(screen.queryByTestId('offers-header-concierge-btn')).toBeNull();
    });
  });

  it('verifies escrow concierge button is removed from settlement shield', async () => {
    apiService.getMyOffers.mockResolvedValue({
      data: { offers: [buildOffer({ id: 'offer-shield-1' })], total: 1, has_more: false },
    });

    const screen = render(<OffersScreen navigation={navigation} />);

    await waitFor(() => {
      expect(screen.getByTestId('offers-settlement-shield')).toBeTruthy();
      expect(screen.queryByTestId('offers-escrow-concierge-btn')).toBeNull();
    });
  });

  it('renders VIP cockpit accreditation badge and verifies empty-state concierge hotline is removed', async () => {
    apiService.getMyOffers.mockResolvedValue({
      data: { offers: [], total: 0, has_more: false },
    });

    const screen = render(<OffersScreen navigation={navigation} />);

    await waitFor(() => {
      expect(screen.getByTestId('offers-cockpit-vip-badge')).toBeTruthy();
      expect(screen.queryByTestId('offers-empty-concierge-btn')).toBeNull();
    });
  });

  it('keeps filter chips and offer action buttons compact to fit their labels', async () => {
    const { StyleSheet } = require('react-native');
    apiService.getMyOffers.mockResolvedValue({
      data: { offers: [buildOffer({ id: 'offer-compact-1' })], total: 1, has_more: false },
    });

    const screen = render(<OffersScreen navigation={navigation} />);

    await waitFor(() => {
      expect(screen.getByTestId('offers-role-scroll')).toBeTruthy();
      expect(screen.getByTestId('offer-accept-btn-offer-compact-1')).toBeTruthy();
    });

    const roleScrollStyle = StyleSheet.flatten(screen.getByTestId('offers-role-scroll').props.style);
    const statusScrollStyle = StyleSheet.flatten(screen.getByTestId('offers-status-scroll').props.style);
    const acceptBtnStyle = StyleSheet.flatten(screen.getByTestId('offer-accept-btn-offer-compact-1').props.style);
    const roleChipStyle = StyleSheet.flatten(screen.getByTestId('offers-role-all').props.style);

    expect(roleScrollStyle.flexGrow).toBe(0);
    expect(statusScrollStyle.flexGrow).toBe(0);
    expect(roleChipStyle.flex).toBeUndefined();
    expect(acceptBtnStyle.flex).toBeUndefined();
    expect(acceptBtnStyle.flexGrow).toBe(0);
  });
});