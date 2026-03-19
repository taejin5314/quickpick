import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { ScoredRestaurant } from '../types';
import { FoodStackParamList } from '../types/navigation';
import { useSaved } from '../context/SavedContext';
import { useDecision } from '../context/DecisionContext';
import { colors } from '../constants/colors';
import { shadows } from '../constants/spacing';
import { serifFont } from '../constants/typography';
import { formatDistance, priceSymbol } from '../utils/format';
import { Badge } from '../components/ui/Badge';

type Nav = NativeStackNavigationProp<FoodStackParamList, 'TopPicks'>;
type Route = RouteProp<FoodStackParamList, 'TopPicks'>;

export function TopPicksScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { liked, all } = route.params;
  const { toggleSave, isSaved } = useSaved();
  const { setCurrentPick, currentPickId } = useDecision();

  const hasLikes = liked.length > 0;
  // Show liked restaurants, or fall back to top 3 from all results
  const displayList = hasLikes ? liked : all.slice(0, 3);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.backBtn}
        >
          <Feather name="arrow-left" size={20} color={colors.ink} />
        </TouchableOpacity>
        <View style={styles.headerIcon}>
          <Feather name={hasLikes ? 'heart' : 'star'} size={17} color={colors.forest} />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.headerTitle, { fontFamily: serifFont }]}>
            {hasLikes ? 'Your picks' : 'Top recommendations'}
          </Text>
          <Text style={styles.headerSub}>
            {hasLikes
              ? `You liked ${liked.length} ${liked.length === 1 ? 'place' : 'places'}`
              : "Didn't like anything — here are the best anyway"}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {displayList.map((r, i) => (
          <PickCard
            key={r.id}
            restaurant={r}
            rank={i + 1}
            isSaved={isSaved(r.id)}
            isPicked={currentPickId === r.id}
            onPress={() => navigation.navigate('RestaurantDetail', { restaurant: r })}
            onSave={() => toggleSave(r.id)}
            onPick={() => setCurrentPick(r.id)}
          />
        ))}

        {/* Swipe again */}
        <TouchableOpacity
          style={styles.swipeAgainBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.85}
        >
          <Feather name="refresh-cw" size={15} color={colors.forest} />
          <Text style={styles.swipeAgainText}>Swipe again</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────
// Individual pick card
// ─────────────────────────────────────────────
interface PickCardProps {
  restaurant: ScoredRestaurant;
  rank: number;
  isSaved: boolean;
  isPicked: boolean;
  onPress: () => void;
  onSave: () => void;
  onPick: () => void;
}

function PickCard({ restaurant, rank, isSaved, isPicked, onPress, onSave, onPick }: PickCardProps) {
  return (
    <TouchableOpacity
      style={[styles.card, isPicked && styles.cardActive]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      {/* Rank badge */}
      <View style={[styles.rankBadge, isPicked && styles.rankBadgeActive]}>
        <Text style={[styles.rankText, isPicked && styles.rankTextActive]}>{rank}</Text>
      </View>

      <View style={styles.cardContent}>
        {/* Name row */}
        <View style={styles.cardTop}>
          <Text style={styles.cardName} numberOfLines={1}>
            {restaurant.name}
          </Text>
          <TouchableOpacity
            onPress={onSave}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Feather
              name="bookmark"
              size={18}
              color={isSaved ? colors.gold : colors.inkFaint}
            />
          </TouchableOpacity>
        </View>

        {/* Meta */}
        <View style={styles.cardMeta}>
          <Feather name="star" size={12} color={colors.gold} />
          <Text style={styles.cardMetaText}>
            {' '}{restaurant.rating.toFixed(1)} · {formatDistance(restaurant.distanceKm)} · {priceSymbol(restaurant.priceLevel)}
          </Text>
        </View>

        {/* Badges */}
        <View style={styles.cardBadges}>
          <Badge
            label={restaurant.isOpenNow ? 'Open' : 'Closed'}
            variant={restaurant.isOpenNow ? 'open' : 'closed'}
          />
          <Badge label={restaurant.cuisine} />
        </View>

        {/* Recommendation reason */}
        <Text style={styles.cardReason} numberOfLines={2}>
          {restaurant.recommendationReason}
        </Text>

        {/* Pick this */}
        <TouchableOpacity
          style={[styles.pickBtn, isPicked && styles.pickBtnActive]}
          onPress={onPick}
          activeOpacity={0.85}
        >
          <Feather
            name={isPicked ? 'check' : 'check-circle'}
            size={14}
            color={isPicked ? colors.white : colors.forest}
          />
          <Text style={[styles.pickBtnText, isPicked && styles.pickBtnTextActive]}>
            {isPicked ? "Your pick" : 'Pick this'}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

// ─────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.paper,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.forestLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1 },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.3,
  },
  headerSub: {
    fontSize: 12,
    color: colors.inkMuted,
    marginTop: 1,
  },

  scroll: { padding: 16, paddingBottom: 40, gap: 12 },

  // Pick card
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    gap: 14,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  cardActive: {
    borderColor: colors.forest,
    backgroundColor: colors.forestLight,
  },

  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.surface3,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 2,
  },
  rankBadgeActive: {
    backgroundColor: colors.forest,
  },
  rankText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.inkMuted,
  },
  rankTextActive: {
    color: colors.white,
  },

  cardContent: { flex: 1, gap: 8 },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.2,
    flex: 1,
    marginRight: 8,
  },
  cardMeta: { flexDirection: 'row', alignItems: 'center' },
  cardMetaText: { fontSize: 13, color: colors.inkMuted },
  cardBadges: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  cardReason: {
    fontSize: 13,
    color: colors.inkMuted,
    lineHeight: 18,
  },

  pickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.forest,
    alignSelf: 'flex-start',
  },
  pickBtnActive: {
    backgroundColor: colors.forest,
    borderColor: colors.forest,
  },
  pickBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.forest,
  },
  pickBtnTextActive: {
    color: colors.white,
  },

  // Swipe again
  swipeAgainBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.forest,
  },
  swipeAgainText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.forest,
  },
});
