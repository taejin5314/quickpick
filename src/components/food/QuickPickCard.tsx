import React, { memo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ScoredRestaurant } from '../../types';
import { Badge } from '../ui/Badge';
import { formatDistance, priceSymbol } from '../../utils/format';
import { QuickPickRole } from '../../utils/scoring';
import { colors } from '../../constants/colors';
import { shadows } from '../../constants/spacing';

interface QuickPickCardProps {
  restaurant: ScoredRestaurant;
  rank: number; // 0-indexed
  role: QuickPickRole;
  isSaved: boolean;
  isCurrentPick: boolean;
  onSave: () => void;
  onPick: () => void;
  onPress: () => void;
}

export const QuickPickCard = memo(function QuickPickCard({
  restaurant: r,
  rank,
  role,
  isSaved,
  isCurrentPick,
  onSave,
  onPick,
  onPress,
}: QuickPickCardProps) {
  const isTopPick = rank === 0;

  return (
    <TouchableOpacity
      style={[styles.card, isTopPick && styles.cardTop, isCurrentPick && styles.cardPicked]}
      onPress={onPress}
      activeOpacity={0.88}
    >
      {/* Top row: role label + save */}
      <View style={styles.topRow}>
        <View style={[styles.rankPill, isTopPick ? styles.rankPillGold : styles.rankPillDefault]}>
          <Text style={styles.rankPillText}>{role}</Text>
        </View>
        <TouchableOpacity
          onPress={onSave}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={[styles.saveBtn, isSaved && styles.saveBtnActive]}
        >
          <Feather name="bookmark" size={13} color={isSaved ? colors.forest : colors.inkFaint} />
        </TouchableOpacity>
      </View>

      {/* Name */}
      <Text style={styles.name} numberOfLines={2}>{r.name}</Text>

      {/* Rating + meta */}
      <View style={styles.metaRow}>
        <Feather name="star" size={11} color={colors.gold} />
        <Text style={styles.metaStrong}> {r.rating.toFixed(1)}</Text>
        <Text style={styles.metaDot}> · </Text>
        <Text style={styles.meta}>{formatDistance(r.distanceKm)}</Text>
        <Text style={styles.metaDot}> · </Text>
        <Text style={styles.meta}>{priceSymbol(r.priceLevel)}</Text>
      </View>

      {/* Status + cuisine badges */}
      <View style={styles.badges}>
        <Badge label={r.isOpenNow ? 'Open' : 'Closed'} variant={r.isOpenNow ? 'open' : 'closed'} />
        <View style={{ width: 5 }} />
        <Badge label={r.cuisine} variant="default" />
      </View>

      {/* Recommendation reason */}
      <View style={styles.reasonBlock}>
        <Text style={styles.reason} numberOfLines={2}>{r.recommendationReason}</Text>
      </View>

      {/* Pick action */}
      {isCurrentPick ? (
        <View style={styles.pickedRow}>
          <Feather name="check-circle" size={12} color={colors.forest} />
          <Text style={styles.pickedText}>Your pick</Text>
        </View>
      ) : (
        <TouchableOpacity style={styles.pickBtn} onPress={onPick} activeOpacity={0.8}>
          <Text style={styles.pickBtnText}>Pick this</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  card: {
    width: 200,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 12,
    ...shadows.card,
  },
  cardTop: {
    borderColor: `${colors.gold}50`,
    borderLeftWidth: 3,
    borderLeftColor: colors.gold,
  },
  cardPicked: {
    borderColor: `${colors.forest}40`,
    borderLeftWidth: 3,
    borderLeftColor: colors.forest,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 11,
  },
  rankPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    flexShrink: 1,
  },
  rankPillDefault: {
    backgroundColor: colors.forest,
  },
  rankPillGold: {
    backgroundColor: colors.gold,
  },
  rankPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 0.2,
  },
  saveBtn: {
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: colors.surface3,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  saveBtnActive: {
    backgroundColor: colors.forestLight,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
    lineHeight: 21,
    marginBottom: 7,
    letterSpacing: -0.1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 9,
  },
  metaStrong: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.ink,
  },
  meta: {
    fontSize: 12,
    color: colors.inkMuted,
  },
  metaDot: {
    fontSize: 12,
    color: colors.inkFaint,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 11,
  },
  reasonBlock: {
    backgroundColor: colors.surface3,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 7,
    marginBottom: 10,
  },
  reason: {
    fontSize: 11,
    color: colors.inkMuted,
    lineHeight: 16,
  },

  // Pick button
  pickBtn: {
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.forestLight,
    alignItems: 'center',
  },
  pickBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.forest,
  },

  // Picked indicator
  pickedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.forestLight,
    justifyContent: 'center',
  },
  pickedText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.forest,
  },
});
