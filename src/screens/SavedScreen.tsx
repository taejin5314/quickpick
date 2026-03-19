import React, { useMemo } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { useSaved } from '../context/SavedContext';
import { MOCK_RESTAURANTS } from '../data/restaurants';
import { rankRestaurants } from '../utils/scoring';
import { formatDistance, priceSymbol } from '../utils/format';
import { Badge } from '../components/ui/Badge';
import { ScoredRestaurant } from '../types';
import { SavedStackParamList } from '../types/navigation';
import { colors } from '../constants/colors';
import { shadows } from '../constants/spacing';
import { serifFont } from '../constants/typography';

type Nav = NativeStackNavigationProp<SavedStackParamList, 'SavedList'>;

export function SavedScreen() {
  const { savedIds, toggleSave } = useSaved();
  const navigation = useNavigation<Nav>();

  const savedRestaurants = useMemo(() => {
    const all = rankRestaurants(MOCK_RESTAURANTS, 5);
    return all.filter((r) => savedIds.has(r.id));
  }, [savedIds]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Saved picks</Text>
          <Text style={styles.subtitle}>
            {savedRestaurants.length === 0
              ? 'Your shortlist lives here'
              : `${savedRestaurants.length} ${savedRestaurants.length === 1 ? 'place' : 'places'} saved`}
          </Text>
        </View>
      </View>

      {savedRestaurants.length === 0 ? (
        <EmptyState />
      ) : (
        <FlatList
          data={savedRestaurants}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <SavedCard
              restaurant={item}
              onPress={() => navigation.navigate('RestaurantDetail', { restaurant: item })}
              onRemove={() => toggleSave(item.id)}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────
// Saved card
// ─────────────────────────────────────────────
function SavedCard({
  restaurant: r,
  onPress,
  onRemove,
}: {
  restaurant: ScoredRestaurant;
  onPress: () => void;
  onRemove: () => void;
}) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      <View style={styles.cardInner}>
        {/* Left: info */}
        <View style={styles.cardInfo}>
          <Text style={styles.cardName} numberOfLines={1}>{r.name}</Text>
          <View style={styles.cardMeta}>
            <Feather name="star" size={11} color={colors.gold} />
            <Text style={styles.cardMetaStrong}> {r.rating.toFixed(1)}</Text>
            <Text style={styles.dot}> · </Text>
            <Text style={styles.cardMetaText}>{r.cuisine}</Text>
            <Text style={styles.dot}> · </Text>
            <Text style={styles.cardMetaText}>{formatDistance(r.distanceKm)}</Text>
            <Text style={styles.dot}> · </Text>
            <Text style={styles.cardMetaText}>{priceSymbol(r.priceLevel)}</Text>
          </View>
          <View style={styles.cardBadges}>
            <Badge label={r.isOpenNow ? 'Open' : 'Closed'} variant={r.isOpenNow ? 'open' : 'closed'} />
          </View>
        </View>

        {/* Right: remove button — X is clearer than filled bookmark */}
        <TouchableOpacity
          style={styles.removeBtn}
          onPress={onRemove}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityLabel="Remove from saved"
        >
          <Feather name="x" size={14} color={colors.inkMuted} />
        </TouchableOpacity>
      </View>

      {/* Reason — 2 lines */}
      <Text style={styles.reason} numberOfLines={2}>{r.recommendationReason}</Text>
    </TouchableOpacity>
  );
}

// ─────────────────────────────────────────────
// Empty state
// ─────────────────────────────────────────────
function EmptyState() {
  return (
    <View style={emptyStyles.wrapper}>
      {/* Wordmark as visual anchor */}
      <View style={emptyStyles.mark}>
        <Text style={emptyStyles.markText}>QP</Text>
      </View>

      <Text style={emptyStyles.title}>Your shortlist lives here</Text>
      <Text style={emptyStyles.body}>
        Browse restaurants and tap{' '}
        <Feather name="bookmark" size={13} color={colors.inkMuted} />{' '}
        on any place to save it here for later.
      </Text>
      <View style={emptyStyles.hint}>
        <Feather name="arrow-down" size={13} color={colors.inkFaint} />
        <Text style={emptyStyles.hintText}>Find options in the Food tab</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.paper,
  },

  // Header
  header: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontFamily: serifFont,
    fontSize: 26,
    color: colors.ink,
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 13,
    color: colors.inkFaint,
  },

  // List
  list: {
    padding: 16,
    paddingBottom: 40,
  },

  // Card
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
    ...shadows.card,
  },
  cardInner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 10,
  },
  cardInfo: { flex: 1 },
  cardName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
    letterSpacing: -0.1,
    marginBottom: 4,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  cardMetaStrong: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.ink,
  },
  cardMetaText: { fontSize: 12, color: colors.inkMuted },
  dot: { fontSize: 12, color: colors.inkFaint },
  cardBadges: { flexDirection: 'row' },

  // Remove button — X is unambiguous
  removeBtn: {
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: colors.surface3,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 1,
  },

  // Reason
  reason: {
    fontSize: 12,
    color: colors.inkFaint,
    lineHeight: 18,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 9,
  },
});

const emptyStyles = StyleSheet.create({
  wrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    paddingBottom: 80,
  },
  mark: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  markText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: -0.3,
  },
  title: {
    fontFamily: serifFont,
    fontSize: 22,
    color: colors.ink,
    marginBottom: 10,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  body: {
    fontSize: 14,
    color: colors.inkMuted,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.surface3,
  },
  hintText: {
    fontSize: 12,
    color: colors.inkFaint,
    fontWeight: '500',
  },
});
