import { useState } from 'react';
import { Alert } from 'react-native';
import { extractApiErrorMessage } from '../utils/apiErrors';

/**
 * Shared owner/admin listing lifecycle hook (mark sold, reopen, soft delete, restore).
 */
export default function useListingLifecycleActions({
  item,
  setItem,
  user,
  t,
  toast,
  navigation,
  ownerField = 'owner',
  ownerIdField = 'owner_id',
  soldSuccessKey = 'listingMarkedSold',
  alreadySoldKey = 'listingAlreadySold',
  onMarkSoldRequest,
  onReopenRequest,
  onRestoreRequest,
  onDeleteRequest,
}) {
  const [loadingAction, setLoadingAction] = useState(null);

  const isSold = item?.status === 'sold';
  const isDeleted = Boolean(item?.deleted_at);
  const ownerId = item?.[ownerField]?.id ?? item?.[ownerIdField];
  const canManageListing = Boolean(user?.id && ownerId && ownerId === user.id) || user?.role === 'admin';
  const canMarkSold = Boolean(item?.id) && item?.status === 'approved' && !isDeleted && canManageListing;
  const canReopen = Boolean(item?.id) && isSold && !isDeleted && canManageListing;
  const canRestore = Boolean(item?.id) && isDeleted && canManageListing;

  const tr = (key, fallback) => (typeof t === 'function' ? t(key) : null) || fallback;

  const showUnavailableAlert = () => {
    Alert.alert(
      isSold ? tr('sold', 'Sold') : tr('error', 'Error'),
      isDeleted
        ? tr('listingUnavailable', 'This listing is currently unavailable.')
        : tr(alreadySoldKey, 'This listing is already sold.')
    );
  };

  const handleMarkSold = () => {
    if (!canMarkSold || loadingAction || typeof onMarkSoldRequest !== 'function') return;

    Alert.alert(
      tr('markSold', 'Mark as Sold'),
      tr('markSoldConfirm', 'Are you sure you want to mark this listing as sold?'),
      [
        { text: tr('cancel', 'Cancel'), style: 'cancel' },
        {
          text: tr('markSold', 'Mark as Sold'),
          onPress: async () => {
            setLoadingAction('sold');
            try {
              const res = await onMarkSoldRequest(item.id);
              setItem(res?.data || { ...item, status: 'sold' });
              toast?.show?.(tr(soldSuccessKey, tr('listingMarkedSold', 'Listing marked as sold.')), { type: 'success' });
            } catch (error) {
              toast?.show?.(extractApiErrorMessage(error, tr('markSoldFailed', 'Failed to mark listing as sold.')), { type: 'error' });
            } finally {
              setLoadingAction(null);
            }
          },
        },
      ]
    );
  };

  const handleReopen = async () => {
    if (!canReopen || loadingAction || typeof onReopenRequest !== 'function') return;

    setLoadingAction('reopen');
    try {
      const res = await onReopenRequest(item.id);
      setItem(res?.data || { ...item, status: 'approved' });
      toast?.show?.(tr('listingReopened', 'Listing reopened successfully.'), { type: 'success' });
    } catch (error) {
      toast?.show?.(extractApiErrorMessage(error, tr('listingReopenFailed', 'Failed to reopen listing.')), { type: 'error' });
    } finally {
      setLoadingAction(null);
    }
  };

  const handleRestore = async () => {
    if (!canRestore || loadingAction || typeof onRestoreRequest !== 'function') return;

    setLoadingAction('restore');
    try {
      const res = await onRestoreRequest(item.id);
      setItem(res?.data || { ...item, deleted_at: null });
      toast?.show?.(tr('listingRestored', 'Listing restored successfully.'), { type: 'success' });
    } catch (error) {
      toast?.show?.(extractApiErrorMessage(error, tr('listingRestoreFailed', 'Failed to restore listing.')), { type: 'error' });
    } finally {
      setLoadingAction(null);
    }
  };

  const handleDelete = () => {
    if (!canManageListing || isDeleted || loadingAction || typeof onDeleteRequest !== 'function') return;

    Alert.alert(
      tr('deleteListing', 'Delete Listing'),
      tr('deleteListingConfirm', 'Are you sure you want to delete this listing?'),
      [
        { text: tr('cancel', 'Cancel'), style: 'cancel' },
        {
          text: tr('deleteListing', 'Delete Listing'),
          style: 'destructive',
          onPress: async () => {
            setLoadingAction('delete');
            try {
              await onDeleteRequest(item.id);
              toast?.show?.(tr('listingDeleted', 'Listing deleted successfully.'), { type: 'success' });
              navigation?.goBack?.();
            } catch (error) {
              toast?.show?.(extractApiErrorMessage(error, tr('listingDeleteFailed', 'Failed to delete listing.')), { type: 'error' });
            } finally {
              setLoadingAction(null);
            }
          },
        },
      ]
    );
  };

  return {
    isSold,
    isDeleted,
    canManageListing,
    loadingAction,
    showUnavailableAlert,
    handleMarkSold,
    handleReopen,
    handleRestore,
    handleDelete,
  };
}
