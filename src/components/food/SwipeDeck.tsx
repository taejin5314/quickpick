import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import { Animated, Dimensions, PanResponder, StyleSheet, View } from 'react-native';
import { ScoredRestaurant } from '../../types';
import { SwipeCard, SwipeCardRef } from './SwipeCard';

const { width: SCREEN_W } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_W * 0.28;
const SWIPE_OUT_DURATION = 260;
const PHOTO_HEIGHT = 200; // must match SwipeCard photoContainer height
const TAP_MAX_MOVEMENT = 8; // px — below this = tap, not swipe

export interface SwipeDeckRef {
  swipeLeft: () => void;
  swipeRight: () => void;
}

interface SwipeDeckProps {
  cards: ScoredRestaurant[];
  currentIndex: number;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onCardPress: (restaurant: ScoredRestaurant) => void;
  isSaved: (id: string) => boolean;
}

export const SwipeDeck = forwardRef<SwipeDeckRef, SwipeDeckProps>(
  function SwipeDeckComponent(
    { cards, currentIndex, onSwipeLeft, onSwipeRight, onCardPress, isSaved },
    ref,
  ) {
    const pan = useRef(new Animated.ValueXY()).current;
    const topCardRef = useRef<SwipeCardRef>(null);

    // Reset pan before native paint whenever the top card changes — prevents off-screen flash
    useLayoutEffect(() => {
      pan.setValue({ x: 0, y: 0 });
    }, [currentIndex, pan]);

    // Animate card out in a given direction, then fire callback
    const triggerSwipe = useCallback(
      (dir: 1 | -1, callback: () => void) => {
        Animated.timing(pan, {
          toValue: { x: dir * (SCREEN_W + 200), y: 0 },
          duration: SWIPE_OUT_DURATION,
          useNativeDriver: false,
        }).start(() => {
          // Don't reset pan here — useLayoutEffect handles it after index increments
          callback();
        });
      },
      [pan],
    );

    // Expose programmatic swipe for action buttons
    useImperativeHandle(
      ref,
      () => ({
        swipeLeft: () => triggerSwipe(-1, onSwipeLeft),
        swipeRight: () => triggerSwipe(1, onSwipeRight),
      }),
      [triggerSwipe, onSwipeLeft, onSwipeRight],
    );

    const topCard = cards[currentIndex];

    // Recreate panResponder when currentIndex changes so closures are fresh
    const panResponder = useMemo(
      () =>
        PanResponder.create({
          // Claim touch immediately — no glitch from delayed capture
          onStartShouldSetPanResponder: () => true,
          onPanResponderMove: (_, { dx, dy }) => {
            // Ignore tiny movements so taps don't jiggle the card
            if (Math.abs(dx) > TAP_MAX_MOVEMENT || Math.abs(dy) > TAP_MAX_MOVEMENT) {
              pan.x.setValue(dx);
              pan.y.setValue(dy);
            }
          },
          onPanResponderRelease: (evt, { dx, dy, vx }) => {
            const isTap =
              Math.abs(dx) < TAP_MAX_MOVEMENT && Math.abs(dy) < TAP_MAX_MOVEMENT;

            if (isTap) {
              const { locationX, locationY } = evt.nativeEvent;
              if (locationY < PHOTO_HEIGHT && topCardRef.current) {
                // Photo area tap: left 40% = prev, right 60% = next
                if (locationX < SCREEN_W * 0.4) {
                  topCardRef.current.prevPhoto();
                } else {
                  topCardRef.current.nextPhoto();
                }
              } else if (topCard) {
                onCardPress(topCard);
              }
              return;
            }

            const isSwipe = Math.abs(dx) > SWIPE_THRESHOLD || Math.abs(vx) > 0.8;
            if (isSwipe) {
              triggerSwipe(dx > 0 ? 1 : -1, dx > 0 ? onSwipeRight : onSwipeLeft);
            } else {
              Animated.spring(pan, {
                toValue: { x: 0, y: 0 },
                friction: 5,
                useNativeDriver: false,
              }).start();
            }
          },
        }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [currentIndex],
    );

    // Derived animated values
    const rotate = pan.x.interpolate({
      inputRange: [-SCREEN_W / 2, 0, SCREEN_W / 2],
      outputRange: ['-10deg', '0deg', '10deg'],
      extrapolate: 'clamp',
    });
    const likeOpacity = pan.x.interpolate({
      inputRange: [0, SWIPE_THRESHOLD],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    });
    const passOpacity = pan.x.interpolate({
      inputRange: [-SWIPE_THRESHOLD, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });
    // Second card swells toward full size as the top card is dragged
    const secondScale = pan.x.interpolate({
      inputRange: [-SWIPE_THRESHOLD, 0, SWIPE_THRESHOLD],
      outputRange: [1, 0.96, 1],
      extrapolate: 'clamp',
    });
    const secondTranslateY = pan.x.interpolate({
      inputRange: [-SWIPE_THRESHOLD, 0, SWIPE_THRESHOLD],
      outputRange: [0, 10, 0],
      extrapolate: 'clamp',
    });

    const nextCard = cards[currentIndex + 1];
    const thirdCard = cards[currentIndex + 2];

    return (
      <View style={styles.deck}>
        {/* Third card — static, deepest in stack */}
        {thirdCard && (
          <View style={[StyleSheet.absoluteFillObject, styles.thirdCard]}>
            <SwipeCard restaurant={thirdCard} isSaved={isSaved(thirdCard.id)} />
          </View>
        )}

        {/* Second card — scales up as top card is dragged */}
        {nextCard && (
          <Animated.View
            style={[
              StyleSheet.absoluteFillObject,
              { transform: [{ scale: secondScale }, { translateY: secondTranslateY }] },
            ]}
          >
            <SwipeCard restaurant={nextCard} isSaved={isSaved(nextCard.id)} />
          </Animated.View>
        )}

        {/* Top card — interactive */}
        {topCard && (
          <Animated.View
            style={[
              StyleSheet.absoluteFillObject,
              {
                transform: [
                  { translateX: pan.x },
                  { translateY: pan.y },
                  { rotate },
                ],
                zIndex: 20,
              },
            ]}
            {...panResponder.panHandlers}
          >
            <SwipeCard
              key={topCard.id}
              ref={topCardRef}
              restaurant={topCard}
              likeOpacity={likeOpacity}
              passOpacity={passOpacity}
              isSaved={isSaved(topCard.id)}
            />
          </Animated.View>
        )}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  deck: { flex: 1 },
  // Static base transform for third card (deepest)
  thirdCard: {
    transform: [{ scale: 0.92 }, { translateY: 20 }],
  },
});
