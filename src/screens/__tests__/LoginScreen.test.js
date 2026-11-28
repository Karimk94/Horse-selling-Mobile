import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Linking } from 'react-native';
import LoginScreen from '../auth/LoginScreen';

const mockSignIn = jest.fn();

jest.mock('../../contexts/AuthContext', () => ({
  useAuth: () => ({
    signIn: mockSignIn,
    isAuthenticated: false,
    user: null,
  }),
}));

jest.mock('../../contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key) => key,
    isRTL: false,
    language: 'en',
    toggleLanguage: jest.fn(),
  }),
}));

jest.mock('../../components/ToastProvider', () => ({
  useToast: () => ({ show: jest.fn() }),
}));

describe('LoginScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Linking, 'openURL').mockImplementation(() => Promise.resolve());
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders branding, input fields, close button, and trust pillars', () => {
    const { getByTestId, getByText } = render(
      <LoginScreen navigation={{ goBack: jest.fn(), navigate: jest.fn() }} />
    );

    expect(getByTestId('auth-close-button')).toBeTruthy();
    expect(getByTestId('login-email-input')).toBeTruthy();
    expect(getByTestId('login-password-input')).toBeTruthy();
    expect(getByTestId('login-submit-button')).toBeTruthy();
    expect(getByText('authWelcomeTitle')).toBeTruthy();
    expect(getByText('authTrustUae')).toBeTruthy();
  });

  it('renders bottom trust shield and verifies concierge WhatsApp buttons are removed', () => {
    const { getByTestId, queryByTestId } = render(
      <LoginScreen navigation={{ goBack: jest.fn(), navigate: jest.fn() }} />
    );

    expect(getByTestId('login-trust-shield')).toBeTruthy();
    expect(queryByTestId('login-concierge-support-btn')).toBeNull();
    expect(queryByTestId('login-concierge-btn')).toBeNull();
  });

  it('handles top dismiss modal button click', () => {
    const goBack = jest.fn();
    const canGoBack = jest.fn().mockReturnValue(true);
    const { getByTestId } = render(
      <LoginScreen navigation={{ goBack, canGoBack, getParent: () => null }} />
    );

    fireEvent.press(getByTestId('auth-close-button'));
    expect(goBack).toHaveBeenCalledTimes(1);
  });

  it('validates fields and calls signIn with email and password', async () => {
    mockSignIn.mockResolvedValueOnce({ access_token: 'test_token' });
    const goBack = jest.fn();
    const { getByTestId } = render(
      <LoginScreen navigation={{ goBack, canGoBack: () => true }} />
    );

    fireEvent.changeText(getByTestId('login-email-input'), 'rider@steedmarket.ae');
    fireEvent.changeText(getByTestId('login-password-input'), 'SecurePass123');
    fireEvent.press(getByTestId('login-submit-button'));

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith('rider@steedmarket.ae', 'SecurePass123');
    });
  });

  it('navigates to Signup screen on tapping sign up link', () => {
    const navigate = jest.fn();
    const { getByTestId } = render(
      <LoginScreen navigation={{ navigate, goBack: jest.fn() }} />
    );

    fireEvent.press(getByTestId('navigate-signup-button'));
    expect(navigate).toHaveBeenCalledWith('Signup');
  });

  it('docks the sign-in button above the keyboard when the keyboard opens and submits cleanly', async () => {
    const { act } = require('@testing-library/react-native');
    const { Keyboard, Platform } = require('react-native');
    const listeners = {};
    const addListenerSpy = jest.spyOn(Keyboard, 'addListener').mockImplementation((event, cb) => {
      listeners[event] = cb;
      return { remove: jest.fn() };
    });

    mockSignIn.mockResolvedValueOnce({ access_token: 'test_token' });
    const goBack = jest.fn();
    const { getByTestId, queryByTestId } = render(
      <LoginScreen navigation={{ goBack, canGoBack: () => true }} />
    );

    expect(queryByTestId('login-sticky-action-bar')).toBeNull();
    expect(getByTestId('login-submit-button')).toBeTruthy();

    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    act(() => {
      listeners[showEvent]?.({ endCoordinates: { height: 300 } });
    });

    expect(getByTestId('login-sticky-action-bar')).toBeTruthy();
    expect(getByTestId('login-submit-button')).toBeTruthy();

    fireEvent.changeText(getByTestId('login-email-input'), 'rider@steedmarket.ae');
    fireEvent.changeText(getByTestId('login-password-input'), 'SecurePass123');
    fireEvent.press(getByTestId('login-submit-button'));

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith('rider@steedmarket.ae', 'SecurePass123');
    });

    act(() => {
      listeners[hideEvent]?.();
    });
    expect(queryByTestId('login-sticky-action-bar')).toBeNull();
    expect(getByTestId('login-submit-button')).toBeTruthy();

    addListenerSpy.mockRestore();
  });
});

