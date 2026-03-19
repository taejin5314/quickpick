import React, { memo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ScoredRestaurant } from '../../types';
import { Badge } from '../ui/Badge';
import { formatDistance, formatReviewCount, priceSymbol } from '../../utils/format';
import { colors } from '../../constants/colors';
import { shadows } from '../../constants/spacing';

interface RestaurantCardProps {
  restaurant: ScoredRestaurant;
  rank: number;
  isSaved: boolean;
  isCurrentPick: boolean;
  onSave: () => void;
  onPick: () => void;
  onPress: () => void;
}

export const RestaurantCard = memo(function RestaurantCard({ restaurant: r, rank, isSaved, isCurrentPick, onSave, onPick, onPress }: RestaurantCardProps) {
  return (
    <TouchableOpacity style={[styles.card, isCurrentPick && styles.cardPicked]} onPress={onPress} activeOpacity={0.9}>
      {/* ── Header row: rank + name + save ── */}
      <View style={styles.header}>
        <View style={[styles.rankBadge, rank === 1 && styles.rankBadgeGold]}>
          <Text style={styles.rankText}>{rank}</Text>
        </View>
        <View style={styles.nameWrap}>
          <Text style={styles.name} numberOfLines={1}>{r.name}</Text>
          {r.isChain && <Text style={styles.chainLabel}>Chain</Text>}
        </View>
        <TouchableOpacity
          style={[styles.saveBtn, isSaved && styles.saveBtnActive]}
          onPress={onSave}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="bookmark" size={14} color={isSaved ? colors.forest : colors.inkFaint} />
        </TouchableOpacity>
      </View>

      {/* ── Status + cuisine ── */}
      <View style={styles.badgeRow}>
        <Badge label={r.isOpenNow ? 'Open now' : 'Closed'} variant={r.isOpenNow ? 'open' : 'closed'} />
        <View style={{ width: 6 }} />
        <Badge label={r.cuisine} variant="default" />
      </View>

      {/* ── Meta: rating, reviews, distance, price ── */}
      <View style={styles.metaRow}>
        <Feather name="star" size={11} color={colors.gold} />
        <Text style={styles.metaStrong}> {r.rating.toFixed(1)}</Text>
        <Text style={styles.metaDot}> · </Text>
        <Text style={styles.meta}>{formatReviewCount(r.reviewCount)} reviews</Text>
        <Text style={styles.metaDot}> · </Text>
        <Text style={styles.meta}>{formatDistance(r.distanceKm)}</Text>
        <Text style={styles.metaDot}> · </Text>
        <Text style={styles.meta}>{priceSymbol(r.priceLevel)}</Text>
      </View>

      {/* ── Recommendation reason — the key value signal ── */}
      <View style={styles.reasonBlock}>
        <Text style={styles.reasonLabel}>Why this place</Text>
        <Text style={styles.reasonText} numberOfLines={2}>{r.recommendationReason}</Text>
      </View>

      {/* ── Pick action ── */}
      {isCurrentPick ? (
        <View style={styles.pickedRow}>
          <Feather name="check-circle" size={12} color={colors.forest} />
          <Text style={styles.pickedText}>Your pick</Text>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.pickBtn}
          onPress={onPick}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          activeOpacity={0.8}
        >
          <Text style={styles.pickBtnText}>Pick this →</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  cardPicked: {
    borderColor: `${colors.forest}40`,
    borderLeftWidth: 3,
    borderLeftColor: colors.forest,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  rankBadge: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  rankBadgeGold: {
    backgroundColor: colors.gold,
  },
  rankText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.white,
  },
  nameWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
    letterSpacing: -0.1,
    flex: 1,
  },
  chainLabel: {
    fontSize: 10,
    color: colors.inkFaint,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
    flexShrink: 0,
  },
  saveBtn: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: colors.surface3,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  saveBtnActive: {
    backgroundColor: colors.forestLight,
  },

  // Status + cuisine badges
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 9,
  },

  // Meta row
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  metaStrong: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  meta: {
    fontSize: 13,
    color: colors.inkMuted,
  },
  metaDot: {
    fontSize: 13,
    color: colors.inkFaint,
  },

  // Pick action
  pickBtn: {
    marginTop: 10,
    paddingVertical: 7,
    alignItems: 'center',
  },
  pickBtnText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.inkFaint,
  },
  pickedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 10,
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: 8,
    backgroundColor: colors.forestLight,
    alignSelf: 'flex-start',
  },
  pickedText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.forest,
  },

  // Reason block — elevated to feel intentional
  reasonBlock: {
    backgroundColor: colors.forestLight,
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  reasonLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.forestMid,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  reasonText: {
    fontSize: 13,
    color: colors.forest,
    lineHeight: 19,
  },
});
