import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import { Linking } from 'react-native';
import AdminModerationDashboardScreen from '../AdminModerationDashboardScreen';
import * as apiService from '../../services/api';

jest.mock('../../services/api', () => ({
  adminGetPendingEquipment: jest.fn(),
  adminGetRejectedEquipment: jest.fn(),
  adminGetAllEquipment: jest.fn(),
  adminGetDeletedEquipment: jest.fn(),
  adminApproveEquipment: jest.fn(),
  adminRejectEquipment: jest.fn(),
  markEquipmentSold: jest.fn(),
  reopenEquipmentListing: jest.fn(),
  restoreEquipmentListing: jest.fn(),
  deleteEquipment: jest.fn(),
  adminGetPendingRiderGear: jest.fn(),
  adminGetRejectedRiderGear: jest.fn(),
  adminGetAllRiderGear: jest.fn(),
  adminGetDeletedRiderGear: jest.fn(),
  adminApproveRiderGear: jest.fn(),
  adminRejectRiderGear: jest.fn(),
  markRiderGearSold: jest.fn(),
  reopenRiderGearListing: jest.fn(),
  restoreRiderGearListing: jest.fn(),
  deleteRiderGear: jest.fn(),
  adminGetPendingServices: jest.fn(),
  adminGetRejectedServices: jest.fn(),
  adminGetAllServices: jest.fn(),
  adminGetDeletedServices: jest.fn(),
  adminApproveService: jest.fn(),
  adminRejectService: jest.fn(),
  markServiceSold: jest.fn(),
  reopenServiceListing: jest.fn(),
  restoreServiceListing: jest.fn(),
  deleteService: jest.fn(),
}));

jest.mock('../../components/ToastProvider', () => ({
  useToast: () => ({ show: jest.fn() }),
}));

const mockPendingEquipment = [
  {
    id: 'eq-pending-1',
    title: 'Pending Jumping Saddle',
    price: 3200,
    location_text: 'Sharjah, UAE',
    category: { name_ar: 'سروج القفز', name_en: 'Jumping Saddles' },
    images: [{ id: 'img-1', image_url: 'https://example.com/saddle.jpg' }],
  },
];

describe('AdminModerationDashboardScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Linking, 'openURL').mockImplementation(() => Promise.resolve());
    apiService.adminGetPendingEquipment.mockResolvedValue({
      data: { items: mockPendingEquipment, total: 1 },
    });
    apiService.adminGetRejectedEquipment.mockResolvedValue({ data: { items: [], total: 0 } });
    apiService.adminGetPendingRiderGear.mockResolvedValue({ data: { items: [], total: 0 } });
    apiService.adminGetRejectedRiderGear.mockResolvedValue({ data: { items: [], total: 0 } });
    apiService.adminGetPendingServices.mockResolvedValue({ data: { items: [], total: 0 } });
    apiService.adminGetRejectedServices.mockResolvedValue({ data: { items: [], total: 0 } });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders pending moderation items correctly', async () => {
    const { getByText } = render(
      <AdminModerationDashboardScreen navigation={{ navigate: jest.fn() }} route={{ params: { language: 'en' } }} />
    );

    await waitFor(() => {
      expect(getByText('Pending Jumping Saddle')).toBeTruthy();
      expect(getByText('3,200 AED')).toBeTruthy();
      expect(getByText('Jumping Saddles')).toBeTruthy();
    });
  });

  it('handles back button navigation', async () => {
    const goBack = jest.fn();
    const { getByTestId, queryByTestId } = render(
      <AdminModerationDashboardScreen navigation={{ goBack }} route={{ params: {} }} />
    );

    fireEvent.press(getByTestId('admin-moderation-back-btn'));
    expect(goBack).toHaveBeenCalledTimes(1);
  });

  it('allows tab switching between verticals and status filters', async () => {
    const { getByTestId, queryByTestId } = render(
      <AdminModerationDashboardScreen navigation={{ navigate: jest.fn() }} route={{ params: {} }} />
    );

    fireEvent.press(getByTestId('tab-rider-gear'));
    await waitFor(() => {
      expect(apiService.adminGetPendingRiderGear).toHaveBeenCalled();
    });

    fireEvent.press(getByTestId('filter-rejected'));
    await waitFor(() => {
      expect(apiService.adminGetRejectedRiderGear).toHaveBeenCalled();
    });
  });

  it('opens reject modal and populates quick reason chip', async () => {
    const { getByTestId, queryByTestId } = render(
      <AdminModerationDashboardScreen navigation={{ navigate: jest.fn() }} route={{ params: {} }} />
    );

    await waitFor(() => {
      expect(getByTestId('admin-reject-button-eq-pending-1')).toBeTruthy();
    });

    fireEvent.press(getByTestId('admin-reject-button-eq-pending-1'));

    await waitFor(() => {
      expect(getByTestId('quick-reason-photos')).toBeTruthy();
      expect(getByTestId('reject-reason-input')).toBeTruthy();
    });

    fireEvent.press(getByTestId('quick-reason-photos'));
    expect(getByTestId('reject-reason-input').props.value).toContain('Low photo quality or resolution');
  });

  it('verifies quality & accreditation standards shield is removed and hotline buttons are removed', async () => {
    const { queryByTestId } = render(
      <AdminModerationDashboardScreen navigation={{ navigate: jest.fn() }} route={{ params: {} }} />
    );

    // Header hotline button is removed
    await waitFor(() => {
      expect(queryByTestId('admin-moderation-header-concierge-btn')).toBeNull();
    });

    // Shield card is removed per admin requirements, escalation button removed
    expect(queryByTestId('moderation-standards-shield')).toBeNull();
    expect(queryByTestId('moderation-escalation-concierge-btn')).toBeNull();
  });

  it('supports approved, sold, and deleted filters with lifecycle actions', async () => {
    const { Alert } = require('react-native');
    const alertSpy = jest.spyOn(Alert, 'alert');
    apiService.adminGetAllEquipment.mockImplementation((_s, _l, status) => {
      if (status === 'approved') {
        return Promise.resolve({
          data: {
            items: [{ id: 'eq-app-1', title: 'Approved Bridle', price: 900, status: 'approved', images: [] }],
            total: 1,
          },
        });
      }
      return Promise.resolve({
        data: {
          items: [{ id: 'eq-sold-1', title: 'Sold Saddle', price: 2100, status: 'sold', images: [] }],
          total: 1,
        },
      });
    });
    apiService.adminGetDeletedEquipment.mockResolvedValue({
      data: {
        items: [{ id: 'eq-del-1', title: 'Deleted Stirrups', price: 400, status: 'approved', deleted_at: '2026-11-20T00:00:00Z', images: [] }],
        total: 1,
      },
    });
    apiService.markEquipmentSold.mockResolvedValue({});
    apiService.reopenEquipmentListing.mockResolvedValue({});
    apiService.restoreEquipmentListing.mockResolvedValue({});

    const { getByTestId, getByText } = render(
      <AdminModerationDashboardScreen navigation={{ navigate: jest.fn() }} route={{ params: {} }} />
    );

    fireEvent.press(getByTestId('filter-approved'));
    await waitFor(() => {
      expect(getByText('Approved Bridle')).toBeTruthy();
      expect(getByTestId('admin-mark-sold-button-eq-app-1')).toBeTruthy();
    });

    fireEvent.press(getByTestId('admin-mark-sold-button-eq-app-1'));
    await alertSpy.mock.calls[0][2][1].onPress();
    await waitFor(() => {
      expect(apiService.markEquipmentSold).toHaveBeenCalledWith('eq-app-1');
    });

    fireEvent.press(getByTestId('filter-sold'));
    await waitFor(() => {
      expect(getByTestId('admin-reopen-button-eq-sold-1')).toBeTruthy();
    });
    fireEvent.press(getByTestId('admin-reopen-button-eq-sold-1'));
    await waitFor(() => {
      expect(apiService.reopenEquipmentListing).toHaveBeenCalledWith('eq-sold-1');
    });

    fireEvent.press(getByTestId('filter-deleted'));
    await waitFor(() => {
      expect(getByTestId('admin-restore-button-eq-del-1')).toBeTruthy();
    });
    fireEvent.press(getByTestId('admin-restore-button-eq-del-1'));
    await waitFor(() => {
      expect(apiService.restoreEquipmentListing).toHaveBeenCalledWith('eq-del-1');
    });
    alertSpy.mockRestore();
  });
});

