import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, FONTS } from '../config/theme';

export default function ListingOwnerActions({
  canManage = false,
  status,
  isDeleted = false,
  loadingAction = null,
  onMarkSold,
  onReopen,
  onRestore,
  onDelete,
  isRTL = false,
  t,
  containerStyle,
  testIDPrefix = 'listing-owner',
}) {
  if (!canManage) return null;

  const showMarkSold = !isDeleted && status === 'approved' && typeof onMarkSold === 'function';
  const showReopen = !isDeleted && status === 'sold' && typeof onReopen === 'function';
  const showRestore = isDeleted && typeof onRestore === 'function';
  const showDelete = !isDeleted && typeof onDelete === 'function';

  if (!showMarkSold && !showReopen && !showRestore && !showDelete) {
    return null;
  }

  const busy = Boolean(loadingAction);
  const tr = (key, fallback) => (typeof t === 'function' ? t(key) : null) || fallback;

  return (
    <View testID={`${testIDPrefix}-actions-card`} style={[styles.card, containerStyle]}>
      {showMarkSold && (
        <TouchableOpacity
          testID={`${testIDPrefix}-mark-sold-btn`}
          style={[styles.btn, styles.soldBtn, isRTL && styles.rowRTL, busy && styles.disabledBtn]}
          onPress={onMarkSold}
          disabled={busy}
          activeOpacity={0.85}
        >
          {loadingAction === 'sold' ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <>
              <Ionicons name="checkmark-done-circle-outline" size={18} color={COLORS.white} />
              <Text style={styles.btnText}>{tr('markSold', 'Mark as Sold')}</Text>
            </>
          )}
        </TouchableOpacity>
      )}

      {showReopen && (
        <TouchableOpacity
          testID={`${testIDPrefix}-reopen-btn`}
          style={[styles.btn, styles.reopenBtn, isRTL && styles.rowRTL, busy && styles.disabledBtn]}
          onPress={onReopen}
          disabled={busy}
          activeOpacity={0.85}
        >
          {loadingAction === 'reopen' ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <>
              <Ionicons name="refresh-circle-outline" size={18} color={COLORS.white} />
              <Text style={styles.btnText}>{tr('reopenListing', 'Reopen Listing')}</Text>
            </>
          )}
        </TouchableOpacity>
      )}

      {showRestore && (
        <TouchableOpacity
          testID={`${testIDPrefix}-restore-btn`}
          style={[styles.btn, styles.restoreBtn, isRTL && styles.rowRTL, busy && styles.disabledBtn]}
          onPress={onRestore}
          disabled={busy}
          activeOpacity={0.85}
        >
          {loadingAction === 'restore' ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <>
              <Ionicons name="return-up-back-outline" size={18} color={COLORS.white} />
              <Text style={styles.btnText}>{tr('restoreListing', 'Restore Listing')}</Text>
            </>
          )}
        </TouchableOpacity>
      )}

      {showDelete && (
        <TouchableOpacity
          testID={`${testIDPrefix}-delete-btn`}
          style={[styles.btn, styles.deleteBtn, isRTL && styles.rowRTL, busy && styles.disabledBtn]}
          onPress={onDelete}
          disabled={busy}
          activeOpacity={0.85}
        >
          {loadingAction === 'delete' ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <>
              <Ionicons name="trash-outline" size={18} color={COLORS.white} />
              <Text style={styles.btnText}>{tr('deleteListing', 'Delete Listing')}</Text>
            </>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  btn: {
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm + 2,
    gap: SPACING.xs,
    flexDirection: 'row',
  },
  soldBtn: {
    backgroundColor: '#3E4B5B',
  },
  reopenBtn: {
    backgroundColor: COLORS.primary,
  },
  restoreBtn: {
    backgroundColor: COLORS.success,
  },
  deleteBtn: {
    backgroundColor: COLORS.error,
  },
  disabledBtn: {
    opacity: 0.55,
  },
  btnText: {
    ...FONTS.button,
    color: COLORS.white,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
});
