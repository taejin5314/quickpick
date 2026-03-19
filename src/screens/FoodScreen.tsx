import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { applyFilters, DEFAULT_FILTERS, getUniqueCuisines } from '../utils/filters';
import { rankRestaurants } from '../utils/scoring';
import { FilterState, ScoredRestaurant } from '../types';
import { FoodStackParamList } from '../types/navigation';
import { useSaved } from '../context/SavedContext';
import { useDecision } from '../context/DecisionContext';
import { useLocation } from '../hooks/useLocation';
import { useRestaurants } from '../hooks/useRestaurants';
import { useSwipeDeck } from '../hooks/useSwipeDeck';
import { SwipeDeck, SwipeDeckRef } from '../components/food/SwipeDeck';
import { FilterSheet } from '../components/food/FilterSheet';
import { StatusView } from '../components/ui/StatusView';
import { colors } from '../constants/colors';
import { serifFont } from '../constants/typography';

type FoodNav = NativeStackNavigationProp<FoodStackParamList, 'FoodList'>;

export function FoodScreen() {
  const navigation = useNavigation<FoodNav>();
  const { toggleSave, isSaved } = useSaved();
  const { currentPickId, setCurrentPick, clearPick } = useDecision();
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [showFilterSheet, setShowFilterSheet] = useState(false);

  // Location + restaurant data
  const { location, permissionStatus, isLoading: isLocationLoading, requestPermission } = useLocation();
  const { restaurants, isLoading: isRestaurantsLoading, error, refetch } = useRestaurants(location);

  const cuisines = useMemo(() => getUniqueCuisines(restaurants), [restaurants]);

  const results = useMemo(() => {
    const filtered = applyFilters(restaurants, filters);
    return rankRestaurants(filtered, filters.radiusKm);
  }, [restaurants, filters]);

  // Swipe deck state
  const { currentIndex, batch, totalCards, currentCard, likedRestaurants, isDone, canSwipeAgain, like, pass, nextBatch, resetDeck } =
    useSwipeDeck(results);

  // Ref for programmatic swipe (action buttons)
  const deckRef = useRef<SwipeDeckRef>(null);

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (filters.radiusKm !== DEFAULT_FILTERS.radiusKm) n++;
    if (filters.minRating !== DEFAULT_FILTERS.minRating) n++;
    if (filters.minReviews !== DEFAULT_FILTERS.minReviews) n++;
    if (filters.priceLevels.length) n++;
    if (filters.cuisines.length) n++;
    if (filters.hideChains) n++;
    if (filters.openNow) n++;
    return n;
  }, [filters]);

  // Your pick — resolved from all restaurants (not just filtered)
  const allRanked = useMemo(() => rankRestaurants(restaurants, 5), [restaurants]);
  const currentPick = useMemo(
    () => (currentPickId ? allRanked.find(r => r.id === currentPickId) ?? null : null),
    [currentPickId, allRanked],
  );

  // Navigation handlers
  const handleCardPress = useCallback(
    (r: ScoredRestaurant) => navigation.navigate('RestaurantDetail', { restaurant: r }),
    [navigation],
  );
  const handleViewPicks = useCallback(() => {
    navigation.navigate('TopPicks', { liked: likedRestaurants, all: results });
  }, [navigation, likedRestaurants, results]);

  // Action button handlers — drive the deck animation, which fires like/pass on completion
  const handleLike = useCallback(() => deckRef.current?.swipeRight(), []);
  const handlePass = useCallback(() => deckRef.current?.swipeLeft(), []);

  // Filter handlers — reset deck so currentIndex stays valid
  const handleApplyFilters = useCallback(
    (newFilters: FilterState) => {
      setFilters(newFilters);
      resetDeck();
    },
    [resetDeck],
  );
  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    resetDeck();
  }, [resetDeck]);

  const openSheet = useCallback(() => setShowFilterSheet(true), []);
  const closeSheet = useCallback(() => setShowFilterSheet(false), []);

  // ── Location loading ──────────────────────────────────
  if (isLocationLoading) {
    return <StatusView icon="loading" body="Finding you…" />;
  }

  // ── Permission request ────────────────────────────────
  if (permissionStatus === 'undetermined') {
    return (
      <StatusView
        icon="map-pin"
        title="See what's nearby"
        body="QuickPick needs your location to find great restaurants close to you."
        actionLabel="Allow location"
        onAction={requestPermission}
      />
    );
  }

  // ── Permission denied ─────────────────────────────────
  if (permissionStatus === 'denied') {
    return (
      <StatusView
        icon="map-pin"
        iconColor={colors.inkFaint}
        title="Location access needed"
        body="Enable location access in Settings to discover restaurants near you."
        actionLabel="Open Settings"
        onAction={() => Linking.openSettings()}
      />
    );
  }

  // ── Restaurants loading ───────────────────────────────
  if (isRestaurantsLoading) {
    return <StatusView icon="loading" body="Finding restaurants…" />;
  }

  // ── Error ─────────────────────────────────────────────
  if (error) {
    return (
      <StatusView
        icon="wifi-off"
        iconColor={colors.inkFaint}
        title="Couldn't load restaurants"
        body={error}
        actionLabel="Try again"
        onAction={refetch}
      />
    );
  }

  // ── Main swipe view ───────────────────────────────────
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Compact header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { fontFamily: serifFont }]}>Food near you</Text>
          {!isDone && results.length > 0 && (
            <Text style={styles.headerSub}>
              {totalCards} {totalCards === 1 ? 'place' : 'places'} · swipe to decide
            </Text>
          )}
        </View>
        <TouchableOpacity style={styles.filterBtn} onPress={openSheet} activeOpacity={0.8}>
          <Feather name="sliders" size={18} color={colors.forest} />
          {activeFilterCount > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Your pick banner */}
      {currentPick && (
        <TouchableOpacity
          style={styles.pickBanner}
          onPress={() => handleCardPress(currentPick)}
          activeOpacity={0.9}
        >
          <View style={styles.pickBannerLeft}>
            <View style={styles.pickBannerBadge}>
              <View style={styles.pickBannerDot} />
              <Text style={styles.pickBannerLabel}>Your pick</Text>
            </View>
            <Text style={styles.pickBannerName} numberOfLines={1}>
              {currentPick.name}
            </Text>
          </View>
          <TouchableOpacity
            onPress={clearPick}
            style={styles.pickClearBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.pickClearText}>Change</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      )}

      {/* Content area */}
      {results.length === 0 ? (
        <EmptyState onReset={resetFilters} hasFilters={activeFilterCount > 0} />
      ) : isDone ? (
        <DoneState
          likedCount={likedRestaurants.length}
          canSwipeAgain={canSwipeAgain}
          onViewPicks={handleViewPicks}
          onSwipeAgain={nextBatch}
          onStartOver={resetDeck}
        />
      ) : (
        <View style={styles.swipeContainer}>
          {/* Card deck — fills available space */}
          <View style={styles.deckArea}>
            <SwipeDeck
              ref={deckRef}
              cards={batch}
              currentIndex={currentIndex}
              onSwipeLeft={pass}
              onSwipeRight={like}
              onCardPress={handleCardPress}
              isSaved={isSaved}
            />
          </View>

          {/* Progress indicator */}
          <Text style={styles.progress}>
            {currentIndex + 1} of {totalCards}
          </Text>

          {/* Action buttons: Pass · Save · Like */}
          <View style={styles.actions}>
            <TouchableOpacity style={styles.passBtn} onPress={handlePass} activeOpacity={0.85}>
              <Feather name="x" size={28} color={colors.closed} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveBtn}
              onPress={() => currentCard && toggleSave(currentCard.id)}
              activeOpacity={0.85}
            >
              <Feather
                name="bookmark"
                size={22}
                color={currentCard && isSaved(currentCard.id) ? colors.gold : colors.inkFaint}
              />
            </TouchableOpacity>

            <TouchableOpacity style={styles.likeBtn} onPress={handleLike} activeOpacity={0.85}>
              <Feather name="heart" size={28} color={colors.open} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      <FilterSheet
        visible={showFilterSheet}
        filters={filters}
        cuisines={cuisines}
        allRestaurants={restaurants}
        onClose={closeSheet}
        onApply={handleApplyFilters}
      />
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────
// Done state — shown when deck is exhausted
// ─────────────────────────────────────────────
function DoneState({
  likedCount,
  canSwipeAgain,
  onViewPicks,
  onSwipeAgain,
  onStartOver,
}: {
  likedCount: number;
  canSwipeAgain: boolean;
  onViewPicks: () => void;
  onSwipeAgain: () => void;
  onStartOver: () => void;
}) {
  const allSeen = !canSwipeAgain;

  return (
    <View style={doneStyles.center}>
      <View style={doneStyles.iconBox}>
        <Feather
          name={allSeen ? 'map-pin' : likedCount > 0 ? 'check-circle' : 'refresh-cw'}
          size={28}
          color={colors.forest}
        />
      </View>
      <Text style={[doneStyles.title, { fontFamily: serifFont }]}>
        {allSeen
          ? "You've seen everything nearby"
          : likedCount > 0
          ? `You liked ${likedCount} place${likedCount > 1 ? 's' : ''}`
          : "You've seen them all"}
      </Text>
      <Text style={doneStyles.body}>
        {allSeen
          ? likedCount > 0
            ? 'No more places left. Check your picks or start over to see them all again.'
            : 'No more places left nearby. Start over or adjust your filters.'
          : likedCount > 0
          ? 'Ready to decide? See your picks and make your pick.'
          : "Didn't love anything? See the top picks anyway."}
      </Text>
      <TouchableOpacity style={doneStyles.primaryBtn} onPress={onViewPicks} activeOpacity={0.9}>
        <Text style={doneStyles.primaryBtnText}>
          {likedCount > 0 ? 'See your picks' : 'See top picks'}
        </Text>
        <Feather name="arrow-right" size={16} color={colors.white} />
      </TouchableOpacity>
      {canSwipeAgain ? (
        <TouchableOpacity style={doneStyles.secondaryBtn} onPress={onSwipeAgain} activeOpacity={0.85}>
          <Feather name="refresh-cw" size={14} color={colors.forest} />
          <Text style={doneStyles.secondaryBtnText}>Swipe again</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={doneStyles.secondaryBtn} onPress={onStartOver} activeOpacity={0.85}>
          <Feather name="rotate-ccw" size={14} color={colors.forest} />
          <Text style={doneStyles.secondaryBtnText}>Start over</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─────────────────────────────────────────────
// Empty state — no restaurants match filters
// ─────────────────────────────────────────────
function EmptyState({ onReset, hasFilters, allPassed }: { onReset: () => void; hasFilters: boolean; allPassed?: boolean }) {
  return (
    <View style={emptyStyles.wrapper}>
      <View style={emptyStyles.iconWrapper}>
        <Text style={emptyStyles.icon}>{allPassed ? '✓' : '◎'}</Text>
      </View>
      <Text style={emptyStyles.title}>
        {allPassed ? 'All caught up' : 'Nothing matches right now'}
      </Text>
      <Text style={emptyStyles.body}>
        {allPassed
          ? "You've passed all nearby restaurants today. Come back tomorrow for fresh picks."
          : hasFilters
          ? 'Your filters are a bit narrow. Try widening the radius or removing a filter.'
          : 'No restaurants found nearby. Try increasing the radius.'}
      </Text>
      <TouchableOpacity style={emptyStyles.btn} onPress={onReset} activeOpacity={0.85}>
        <Text style={emptyStyles.btnText}>Reset to defaults</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },

  // Compact header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.4,
    marginBottom: 2,
  },
  headerSub: { fontSize: 12, color: colors.inkFaint },
  filterBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.forestLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  filterBadgeText: { fontSize: 9, fontWeight: '700', color: colors.white },

  // Your pick banner
  pickBanner: {
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: colors.forestLight,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: `${colors.forest}25`,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pickBannerLeft: { flex: 1 },
  pickBannerBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 3 },
  pickBannerDot: { width: 6, height: 6, borderRadius: 999, backgroundColor: colors.forest },
  pickBannerLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.forest,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  pickBannerName: { fontSize: 14, fontWeight: '600', color: colors.ink, letterSpacing: -0.1 },
  pickClearBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: `${colors.forest}35`,
    flexShrink: 0,
  },
  pickClearText: { fontSize: 12, fontWeight: '500', color: colors.forest },

  // Swipe area
  swipeContainer: { flex: 1, paddingBottom: 16 },
  deckArea: {
    flex: 1,
    marginHorizontal: 16,
    marginBottom: 14,
  },

  // Progress text
  progress: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.inkFaint,
    marginBottom: 16,
    fontWeight: '500',
  },

  // Action buttons
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    paddingHorizontal: 24,
    marginBottom: 8,
  },
  passBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.closedBg,
    borderWidth: 1.5,
    borderColor: `${colors.closed}40`,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: { shadowColor: colors.closed, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8 },
      android: { elevation: 3 },
    }),
  },
  saveBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  likeBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.openBg,
    borderWidth: 1.5,
    borderColor: `${colors.open}40`,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: { shadowColor: colors.open, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8 },
      android: { elevation: 3 },
    }),
  },
});

const doneStyles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    paddingBottom: 60,
    gap: 0,
  },
  iconBox: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: colors.forestLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
    textAlign: 'center',
    letterSpacing: -0.3,
    marginBottom: 10,
  },
  body: {
    fontSize: 14,
    color: colors.inkMuted,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.forest,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 14,
    marginBottom: 12,
  },
  primaryBtnText: { color: colors.white, fontSize: 15, fontWeight: '600' },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.forest,
  },
  secondaryBtnText: { color: colors.forest, fontSize: 14, fontWeight: '500' },
});

const emptyStyles = StyleSheet.create({
  wrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    paddingBottom: 80,
  },
  iconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.surface3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  icon: { fontSize: 24, color: colors.inkFaint },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.ink,
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  body: {
    fontSize: 14,
    color: colors.inkMuted,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 24,
  },
  btn: {
    backgroundColor: colors.forest,
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 14,
  },
  btnText: { color: colors.white, fontSize: 14, fontWeight: '600' },
});
