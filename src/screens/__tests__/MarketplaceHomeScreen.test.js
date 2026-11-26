import React from 'react';
import { render, waitFor, fireEvent, within } from '@testing-library/react-native';
import MarketplaceHomeScreen from '../MarketplaceHomeScreen';
import * as apiService from '../../services/api';
import { COLORS } from '../../config/theme';

jest.mock('../../services/api', () => ({
  getEquipmentList: jest.fn(),
  getRiderGearList: jest.fn(),
  getServicesList: jest.fn(),
}));

jest.mock('../../contexts/AuthContext', () => ({
  useAuth: () => ({ user: null }),
}));

describe('MarketplaceHomeScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    apiService.getEquipmentList.mockResolvedValue({ data: { items: [] } });
    apiService.getRiderGearList.mockResolvedValue({ data: { items: [] } });
    apiService.getServicesList.mockResolvedValue({ data: { items: [] } });
  });

  it('renders marketplace navigation modules correctly', async () => {
    const { getByText, getAllByText } = render(
      <MarketplaceHomeScreen navigation={{ navigate: jest.fn() }} route={{ params: { language: 'en' } }} />
    );

    await waitFor(() => {
      expect(getByText('Horses')).toBeTruthy();
      expect(getAllByText('horse').length).toBeGreaterThan(0);
      expect(getByText('Equipment')).toBeTruthy();
      expect(getByText('Rider Gear')).toBeTruthy();
      expect(getByText('Services')).toBeTruthy();
    });
  });

  it('navigates to equipment list when equipment module card is pressed', async () => {
    const navigate = jest.fn();
    const { getByText } = render(
      <MarketplaceHomeScreen navigation={{ navigate }} route={{ params: { language: 'en' } }} />
    );

    await waitFor(() => {
      expect(getByText('Equipment')).toBeTruthy();
    });

    fireEvent.press(getByText('Equipment'));
    expect(navigate).toHaveBeenCalledWith('EquipmentListScreen');
  });

  it('opens the horse listing screen from the horses module', async () => {
    const navigate = jest.fn();
    const { getByText } = render(
      <MarketplaceHomeScreen navigation={{ navigate }} route={{ params: { language: 'en' } }} />
    );

    await waitFor(() => {
      expect(getByText('Horses')).toBeTruthy();
    });

    fireEvent.press(getByText('Horses'));
    expect(navigate).toHaveBeenCalledWith('HomeMain');
  });

  it('renders quick category shortcuts and navigates on tap', async () => {
    const navigate = jest.fn();
    const screen = render(
      <MarketplaceHomeScreen navigation={{ navigate }} route={{ params: { language: 'en' } }} />
    );

    await waitFor(() => {
      expect(screen.getByText('quickCategorySaddles')).toBeTruthy();
      expect(screen.queryByText('conciergeBannerTitle')).toBeNull();
      expect(screen.queryByText('marketplaceProtectionTitle')).toBeNull();
    });

    fireEvent.press(screen.getByText('quickCategorySaddles'));
    expect(navigate).toHaveBeenCalledWith('EquipmentListScreen', { searchQuery: 'Saddle' });
  });

  it('ensures concierge chat banner and marketplace guarantee sections are removed', async () => {
    const screen = render(
      <MarketplaceHomeScreen navigation={{ navigate: jest.fn() }} route={{ params: { language: 'en' } }} />
    );

    await waitFor(() => {
      expect(screen.queryByText('chatWithConcierge')).toBeNull();
      expect(screen.queryByTestId('marketplace-concierge-chat-btn')).toBeNull();
      expect(screen.queryByTestId('marketplace-trust-escrow-btn')).toBeNull();
    });
  });

  it('ensures redundant WhatsApp, message, and post buttons are removed from Browse header and screen', async () => {
    const screen = render(
      <MarketplaceHomeScreen navigation={{ navigate: jest.fn() }} route={{ params: { language: 'en' } }} />
    );

    await waitFor(() => {
      expect(screen.getByText('SteedMarket')).toBeTruthy();
      expect(screen.queryByTestId('marketplace-header-hotline-btn')).toBeNull();
      expect(screen.queryByTestId('marketplace-header-offers-btn')).toBeNull();
      expect(screen.queryByTestId('marketplace-header-create-btn')).toBeNull();
      expect(screen.queryByTestId('marketplace-create-button')).toBeNull();
    });
  });

  it('handles search input clearing and search submission', async () => {
    const navigate = jest.fn();
    const screen = render(
      <MarketplaceHomeScreen navigation={{ navigate }} route={{ params: { language: 'en' } }} />
    );

    const input = screen.getByTestId('marketplace-search-input');
    fireEvent.changeText(input, 'Arabian Stallion');

    // Test clear button
    const clearBtn = screen.getByTestId('marketplace-search-clear-btn');
    expect(clearBtn).toBeTruthy();
    fireEvent.press(clearBtn);
    expect(input.props.value).toBe('');

    // Re-type and submit search
    fireEvent.changeText(input, 'Warmblood');
    fireEvent.press(screen.getByTestId('marketplace-search-submit-btn'));
    expect(navigate).toHaveBeenCalledWith('HomeMain', { searchQuery: 'Warmblood' });
  });

  it('switches search domain scope and navigates to the scoped module', async () => {
    const navigate = jest.fn();
    const screen = render(
      <MarketplaceHomeScreen navigation={{ navigate }} route={{ params: { language: 'en' } }} />
    );

    await waitFor(() => {
      expect(screen.getByTestId('marketplace-scope-equipment')).toBeTruthy();
    });

    // Select Equipment scope
    fireEvent.press(screen.getByTestId('marketplace-scope-equipment'));

    // Search with equipment scope active
    const input = screen.getByTestId('marketplace-search-input');
    fireEvent.changeText(input, 'Saddle');
    fireEvent.press(screen.getByTestId('marketplace-search-submit-btn'));
    expect(navigate).toHaveBeenCalledWith('EquipmentListScreen', { searchQuery: 'Saddle' });
  });

  it('navigates via See All buttons for equipment, rider gear, and services', async () => {
    const navigate = jest.fn();
    const screen = render(
      <MarketplaceHomeScreen navigation={{ navigate }} route={{ params: { language: 'en' } }} />
    );

    await waitFor(() => {
      expect(screen.getByTestId('see-all-equipment-btn')).toBeTruthy();
      expect(screen.getByTestId('see-all-rider-gear-btn')).toBeTruthy();
      expect(screen.getByTestId('see-all-services-btn')).toBeTruthy();
    });

    fireEvent.press(screen.getByTestId('see-all-equipment-btn'));
    expect(navigate).toHaveBeenCalledWith('EquipmentListScreen');

    fireEvent.press(screen.getByTestId('see-all-rider-gear-btn'));
    expect(navigate).toHaveBeenCalledWith('RiderGearListScreen');

    fireEvent.press(screen.getByTestId('see-all-services-btn'));
    expect(navigate).toHaveBeenCalledWith('ServiceListScreen');
  });

  it('renders white outline module icons when unselected and solid white filled icons when selected', async () => {
    const filledLogo = require('../../../assets/logo.png');
    const outlineLogo = require('../../../assets/logo-outline.png');

    const screen = render(
      <MarketplaceHomeScreen navigation={{ navigate: jest.fn() }} route={{ params: { language: 'en' } }} />
    );

    await waitFor(() => {
      expect(screen.getByTestId('module-card-horses')).toBeTruthy();
    });

    // Default state: horses is selected (solid white), other three are outline icons
    const getHorseImg = () => within(screen.getByTestId('module-card-horses')).getByLabelText('SteedMarket Logo');
    expect(getHorseImg().props.source).toEqual(filledLogo);
    expect(getHorseImg().props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ tintColor: COLORS.white })])
    );
    expect(within(screen.getByTestId('module-card-equipment')).getByText('shield-outline')).toBeTruthy();
    expect(within(screen.getByTestId('module-card-rider_gear')).getByText('shirt-outline')).toBeTruthy();
    expect(within(screen.getByTestId('module-card-services')).getByText('construct-outline')).toBeTruthy();

    // Select Equipment: horses switches to white outline, equipment switches to filled shield
    fireEvent.press(screen.getByTestId('marketplace-scope-equipment'));
    expect(getHorseImg().props.source).toEqual(outlineLogo);
    expect(getHorseImg().props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ tintColor: COLORS.white })])
    );
    expect(within(screen.getByTestId('module-card-equipment')).getByText('shield')).toBeTruthy();
    expect(within(screen.getByTestId('module-card-rider_gear')).getByText('shirt-outline')).toBeTruthy();
    expect(within(screen.getByTestId('module-card-services')).getByText('construct-outline')).toBeTruthy();

    // Select Rider Gear: rider_gear switches to filled shirt, equipment reverts to outline
    fireEvent.press(screen.getByTestId('marketplace-scope-rider_gear'));
    expect(within(screen.getByTestId('module-card-equipment')).getByText('shield-outline')).toBeTruthy();
    expect(within(screen.getByTestId('module-card-rider_gear')).getByText('shirt')).toBeTruthy();

    // Select Services: services switches to filled construct, rider_gear reverts to outline
    fireEvent.press(screen.getByTestId('marketplace-scope-services'));
    expect(within(screen.getByTestId('module-card-rider_gear')).getByText('shirt-outline')).toBeTruthy();
    expect(within(screen.getByTestId('module-card-services')).getByText('construct')).toBeTruthy();
  });
});
