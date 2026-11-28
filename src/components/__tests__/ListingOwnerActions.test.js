import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import ListingOwnerActions from '../ListingOwnerActions';

const t = (key) => key;

describe('ListingOwnerActions', () => {
  it('renders nothing when canManage is false', () => {
    const { queryByTestId } = render(
      <ListingOwnerActions
        canManage={false}
        status="approved"
        isDeleted={false}
        onMarkSold={jest.fn()}
        onDelete={jest.fn()}
        t={t}
      />
    );
    expect(queryByTestId('listing-owner-actions-card')).toBeNull();
  });

  it('shows Mark Sold and Delete when approved and active, and triggers callbacks', () => {
    const onMarkSold = jest.fn();
    const onDelete = jest.fn();
    const { getByTestId, queryByTestId } = render(
      <ListingOwnerActions
        canManage
        status="approved"
        isDeleted={false}
        onMarkSold={onMarkSold}
        onReopen={jest.fn()}
        onRestore={jest.fn()}
        onDelete={onDelete}
        t={t}
      />
    );

    fireEvent.press(getByTestId('listing-owner-mark-sold-btn'));
    fireEvent.press(getByTestId('listing-owner-delete-btn'));

    expect(onMarkSold).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(queryByTestId('listing-owner-reopen-btn')).toBeNull();
    expect(queryByTestId('listing-owner-restore-btn')).toBeNull();
  });

  it('shows Reopen and Delete when sold and not deleted', () => {
    const onReopen = jest.fn();
    const { getByTestId, queryByTestId } = render(
      <ListingOwnerActions
        canManage
        status="sold"
        isDeleted={false}
        onMarkSold={jest.fn()}
        onReopen={onReopen}
        onDelete={jest.fn()}
        t={t}
      />
    );

    fireEvent.press(getByTestId('listing-owner-reopen-btn'));
    expect(onReopen).toHaveBeenCalledTimes(1);
    expect(queryByTestId('listing-owner-mark-sold-btn')).toBeNull();
  });

  it('shows only Restore when deleted', () => {
    const onRestore = jest.fn();
    const { getByTestId, queryByTestId } = render(
      <ListingOwnerActions
        canManage
        status="approved"
        isDeleted
        onMarkSold={jest.fn()}
        onReopen={jest.fn()}
        onRestore={onRestore}
        onDelete={jest.fn()}
        t={t}
      />
    );

    fireEvent.press(getByTestId('listing-owner-restore-btn'));
    expect(onRestore).toHaveBeenCalledTimes(1);
    expect(queryByTestId('listing-owner-delete-btn')).toBeNull();
    expect(queryByTestId('listing-owner-mark-sold-btn')).toBeNull();
  });
});
