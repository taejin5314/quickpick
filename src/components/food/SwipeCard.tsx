import React, { forwardRef, useImperativeHandle, useState } from 'react';
import {
  Animated,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ScoredRestaurant } from '../../types';
import { colors } from '../../constants/colors';
import { serifFont } from '../../constants/typography';
import { formatDistance, formatReviewCount, priceSymbol } from '../../utils/format';
import { Badge } from '../ui/Badge';

const CUISINE_BG: Record<string, string> = {
  Korean: '#1E3A2F',
  Japanese: '#2A1F1A',
  Italian: '#2E1A14',
  American: '#1A2535',
  Chinese: '#2A1010',
  Mexican: '#2A1800',
  Thai: '#1E180F',
  Indian: '#2A1C00',
  Mediterranean: '#152235',
  French: '#181E35',
};

export interface SwipeCardRef {
  prevPhoto: () => void;
  nextPhoto: () => void;
}

interface SwipeCardProps {
  restaurant: ScoredRestaurant;
  /** 0→1 as user drags right. Undefined for stack cards. */
  likeOpacity?: Animated.AnimatedInterpolation<number>;
  /** 0→1 as user drags left. Undefined for stack cards. */
  passOpacity?: Animated.AnimatedInterpolation<number>;
  isSaved: boolean;
}

export const SwipeCard = forwardRef<SwipeCardRef, SwipeCardProps>(
  function SwipeCardComponent({ restaurant, likeOpacity, passOpacity, isSaved }, ref) {
    const accentBg = CUISINE_BG[restaurant.cuisine] ?? '#1B2E24';
    const allPhotos = restaurant.photoUrls ?? (restaurant.imageUrl ? [restaurant.imageUrl] : []);
    const [failedUrls, setFailedUrls] = useState<Set<string>>(new Set());
    const photos = allPhotos.filter(u => !failedUrls.has(u));
    const [photoIndex, setPhotoIndex] = useState(0);

    const safeIndex = Math.min(photoIndex, Math.max(0, photos.length - 1));

    const prevPhoto = () => setPhotoIndex(i => Math.max(0, i - 1));
    const nextPhoto = () => setPhotoIndex(i => Math.min(photos.length - 1, i + 1));

    useImperativeHandle(ref, () => ({ prevPhoto, nextPhoto }), [photos.length]);

    const onPhotoError = (url: string) => {
      setFailedUrls(prev => new Set(prev).add(url));
      setPhotoIndex(i => Math.max(0, i - 1));
    };

    return (
      <View style={styles.card}>
        {/* LIKE stamp */}
        {likeOpacity && (
          <Animated.View style={[styles.likeStamp, { opacity: likeOpacity }]} pointerEvents="none">
            <Text style={styles.likeText}>LIKE</Text>
          </Animated.View>
        )}

        {/* PASS stamp */}
        {passOpacity && (
          <Animated.View style={[styles.passStamp, { opacity: passOpacity }]} pointerEvents="none">
            <Text style={styles.passText}>PASS</Text>
          </Animated.View>
        )}

        {/* Photo header / accent fallback */}
        {photos.length > 0 ? (
          <View style={styles.photoContainer} pointerEvents="none">
            <Image
              source={{ uri: photos[safeIndex] }}
              style={styles.photo}
              resizeMode="cover"
              onError={() => onPhotoError(photos[safeIndex])}
            />
            <View style={styles.photoOverlay} />

            {/* Arrow hints — visual only, taps handled by SwipeDeck PanResponder */}
            {photos.length > 1 && (
              <>
                <View style={styles.photoZoneLeft}>
                  {safeIndex > 0 && (
                    <View style={styles.arrowLeft}>
                      <Feather name="chevron-left" size={18} color="rgba(255,255,255,0.85)" />
                    </View>
                  )}
                </View>
                <View style={styles.photoZoneRight}>
                  {safeIndex < photos.length - 1 && (
                    <View style={styles.arrowRight}>
                      <Feather name="chevron-right" size={18} color="rgba(255,255,255,0.85)" />
                    </View>
                  )}
                </View>
              </>
            )}

            {/* Dot indicator */}
            {photos.length > 1 && (
              <View style={styles.dots}>
                {photos.map((_, i) => (
                  <View
                    key={i}
                    style={[styles.dot, i === safeIndex && styles.dotActive]}
                  />
                ))}
              </View>
            )}

            <View style={styles.accentRow}>
              <Text style={styles.cuisineText}>{restaurant.cuisine}</Text>
              {isSaved && (
                <View style={styles.savedPill}>
                  <Feather name="bookmark" size={11} color={colors.gold} />
                  <Text style={styles.savedPillText}>Saved</Text>
                </View>
              )}
            </View>
          </View>
        ) : (
          <View style={[styles.accent, { backgroundColor: accentBg }]} pointerEvents="none">
            <View style={styles.circle1} />
            <View style={styles.circle2} />
            <View style={styles.accentRow}>
              <Text style={styles.cuisineText}>{restaurant.cuisine}</Text>
              {isSaved && (
                <View style={styles.savedPill}>
                  <Feather name="bookmark" size={11} color={colors.gold} />
                  <Text style={styles.savedPillText}>Saved</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Card body */}
        <View style={styles.body} pointerEvents="none">
          {/* Top: name, meta, badges */}
          <View>
            <Text style={[styles.name, { fontFamily: serifFont }]} numberOfLines={2}>
              {restaurant.name}
            </Text>
            <View style={styles.metaRow}>
              <Feather name="star" size={13} color={colors.gold} />
              <Text style={styles.metaBold}> {restaurant.rating.toFixed(1)}</Text>
              <Text style={styles.metaFaint}> ({formatReviewCount(restaurant.reviewCount)})</Text>
              <Text style={styles.sep}> · </Text>
              <Feather name="map-pin" size={13} color={colors.inkFaint} />
              <Text style={styles.metaBold}> {formatDistance(restaurant.distanceKm)}</Text>
              <Text style={styles.sep}> · </Text>
              <Text style={styles.metaBold}>{priceSymbol(restaurant.priceLevel)}</Text>
            </View>
            <View style={styles.badges}>
              <Badge
                label={restaurant.isOpenNow ? 'Open' : 'Closed'}
                variant={restaurant.isOpenNow ? 'open' : 'closed'}
              />
              {restaurant.isChain && <Badge label="Chain" />}
              {restaurant.tags.slice(0, 2).map(t => (
                <Badge key={t} label={t} />
              ))}
            </View>
          </View>

          {/* Bottom: reason + tap hint */}
          <View>
            <View style={styles.reason}>
              <Text style={styles.reasonLabel}>Why QuickPick chose this</Text>
              <Text style={styles.reasonText} numberOfLines={4}>
                {restaurant.recommendationReason}
              </Text>
            </View>
            <View style={styles.tapHint}>
              <Text style={styles.tapHintText}>Tap for details</Text>
              <Feather name="chevron-right" size={12} color={colors.inkFaint} />
            </View>
          </View>
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 20,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 18,
      },
      android: { elevation: 8 },
    }),
  },

  // Swipe overlays
  likeStamp: {
    position: 'absolute',
    top: 24,
    left: 20,
    zIndex: 30,
    borderWidth: 3,
    borderColor: colors.open,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    transform: [{ rotate: '-15deg' }],
    backgroundColor: 'rgba(5,150,105,0.06)',
  },
  likeText: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.open,
    letterSpacing: 3,
  },
  passStamp: {
    position: 'absolute',
    top: 24,
    right: 20,
    zIndex: 30,
    borderWidth: 3,
    borderColor: colors.closed,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    transform: [{ rotate: '15deg' }],
    backgroundColor: 'rgba(220,38,38,0.06)',
  },
  passText: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.closed,
    letterSpacing: 3,
  },

  // Photo header
  photoContainer: {
    height: 200,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    padding: 16,
  },
  photo: {
    ...StyleSheet.absoluteFillObject,
  },
  photoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  photoZoneLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '35%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingLeft: 8,
  },
  photoZoneRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: '65%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: 8,
  },
  arrowLeft: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 999,
    padding: 4,
  },
  arrowRight: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 999,
    padding: 4,
  },
  dots: {
    position: 'absolute',
    top: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 5,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  dotActive: {
    backgroundColor: '#fff',
    width: 16,
  },

  // Accent header (fallback when no photo)
  accent: {
    height: 110,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    padding: 16,
  },
  circle1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.05)',
    top: -80,
    right: -50,
  },
  circle2: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.04)',
    bottom: -40,
    left: -20,
  },
  accentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cuisineText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.65)',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  savedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  savedPillText: {
    fontSize: 11,
    color: colors.gold,
    fontWeight: '500',
  },

  // Body
  body: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.4,
    marginBottom: 10,
    lineHeight: 30,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  metaBold: { fontSize: 14, color: colors.ink, fontWeight: '500' },
  metaFaint: { fontSize: 13, color: colors.inkFaint },
  sep: { fontSize: 14, color: colors.inkFaint },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },

  // Recommendation reason
  reason: {
    backgroundColor: colors.forestLight,
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: colors.forest,
    marginBottom: 10,
  },
  reasonLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.forestMid,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 5,
  },
  reasonText: {
    fontSize: 13,
    color: colors.inkMuted,
    lineHeight: 19,
  },

  // Tap hint
  tapHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 3,
  },
  tapHintText: {
    fontSize: 11,
    color: colors.inkFaint,
  },
});
