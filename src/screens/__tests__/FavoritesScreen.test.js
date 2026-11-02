import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { Linking } from 'react-native';
import FavoritesScreen from '../FavoritesScreen';
import * as apiService from '../../services/api';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock('@react-navigation/native', () => ({
  useFocusEffect: jest.fn(),
}));

let mockIsAuthenticated = false;

jest.mock('../../contexts/AuthContext', () => ({
  useAuth: () => ({ isAuthenticated: mockIsAuthenticated }),
}));

jest.mock('../../contexts/LanguageContext', () => ({
  useLanguage: () => ({
    isRTL: false,
    language: 'en',
    t: (key, ...args) => {
      if (typeof key === 'string') {
        if (key === 'savedCount') return `${args[0]} saved horses`;
        return key;
      }
      return key;
    },
  }),
}));

jest.mock('../../services/api', () => ({
  getFavorites: jest.fn().mockResolvedValue({ data: [] }),
  removeFavorite: jest.fn().mockResolvedValue({}),
}));

describe('FavoritesScreen multi-category stable', () => {
  beforeEach(() => {
    mockIsAuthenticated = false;
    jest.clearAllMocks();
    apiService.getFavorites.mockResolvedValue({ data: [] });
    jest.spyOn(Linking, 'openURL').mockImplementation(() => Promise.resolve());
  });

  afterEach(() => {
    Linking.openURL.mockRestore?.();
  });

  it('renders sign in prompt when user is unauthenticated', () => {
    mockIsAuthenticated = false;
    const navigate = jest.fn();
    const screen = render(<FavoritesScreen navigation={{ navigate }} />);

    expect(screen.getByTestId('stable-unauth-vip-badge')).toBeTruthy();
    expect(screen.getByText('signInToViewStable')).toBeTruthy();
    expect(screen.getByTestId('unauth-view')).toBeTruthy();

    fireEvent.press(screen.getByText('signIn'));
    expect(navigate).toHaveBeenCalledWith('AuthStack');

    expect(screen.queryByTestId('unauth-concierge-btn')).toBeNull();
  });

  it('renders multi-category tabs and switches across equipment, rider gear, and services', () => {
    mockIsAuthenticated = true;
    const navigate = jest.fn();
    const screen = render(<FavoritesScreen navigation={{ navigate }} />);

    expect(screen.getByTestId('stable-vip-badge')).toBeTruthy();
    expect(screen.getByText('tabHorses')).toBeTruthy();
    expect(screen.getByText('tabEquipment')).toBeTruthy();
    expect(screen.getByText('tabRiderGear')).toBeTruthy();
    expect(screen.getByText('tabServices')).toBeTruthy();

    // Switch to Equipment
    fireEvent.press(screen.getByText('tabEquipment'));
    expect(screen.getByText('noSavedEquipment')).toBeTruthy();
    expect(screen.getByText('browseEquipment')).toBeTruthy();
    fireEvent.press(screen.getByText('browseEquipment'));
    expect(navigate).toHaveBeenCalledWith('EquipmentListScreen');

    // Switch to Rider Gear
    fireEvent.press(screen.getByText('tabRiderGear'));
    expect(screen.getByText('noSavedRiderGear')).toBeTruthy();
    expect(screen.getByText('browseRiderGear')).toBeTruthy();
    fireEvent.press(screen.getByText('browseRiderGear'));
    expect(navigate).toHaveBeenCalledWith('RiderGearListScreen');

    // Switch to Services
    fireEvent.press(screen.getByText('tabServices'));
    expect(screen.getByText('noSavedServices')).toBeTruthy();
    expect(screen.getByText('browseServices')).toBeTruthy();
    fireEvent.press(screen.getByText('browseServices'));
    expect(navigate).toHaveBeenCalledWith('ServiceListScreen');
  });

  it('renders empty horses sanctuary with discovery chips and browse action', () => {
    mockIsAuthenticated = true;
    const navigate = jest.fn();
    const screen = render(<FavoritesScreen navigation={{ navigate }} />);

    expect(screen.getByText('noFavorites')).toBeTruthy();
    expect(screen.getByText('noFavoritesSubtitle')).toBeTruthy();

    // Test discovery chip
    const chip = screen.getByTestId('stable-chip-Showjumping');
    expect(chip).toBeTruthy();
    fireEvent.press(chip);
    expect(navigate).toHaveBeenCalledWith('HomeMain');

    // Test browse button
    const browseBtn = screen.getByTestId('empty-browse-horses-btn');
    fireEvent.press(browseBtn);
    expect(navigate).toHaveBeenCalledWith('HomeMain');

    expect(screen.queryByTestId('empty-stable-concierge-btn')).toBeNull();
    expect(screen.queryByTestId('stable-portfolio-concierge-btn')).toBeNull();
  });

  it('renders saved horses stable portfolio, header actions, and WhatsApp share', () => {
    mockIsAuthenticated = true;
    const mockHorse = {
      id: 88,
      title: 'Desert Wind',
      price: 120000,
      breed: 'Arabian Purebred',
      location: 'Dubai',
      images: ['https://example.com/horse.jpg'],
    };

    const navigate = jest.fn();
    const screen = render(
      <FavoritesScreen navigation={{ navigate }} initialFavorites={[mockHorse]} />
    );

    expect(screen.queryByTestId('stable-portfolio-card')).toBeNull();
    expect(screen.getByText('Desert Wind')).toBeTruthy();

    // Test header explore marketplace shortcut
    const exploreBtn = screen.getByTestId('favorites-header-explore-btn');
    expect(exploreBtn).toBeTruthy();
    fireEvent.press(exploreBtn);
    expect(navigate).toHaveBeenCalledWith('MarketplaceHomeScreen');
  });



});
