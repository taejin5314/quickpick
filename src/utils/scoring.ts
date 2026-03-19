import { Restaurant, ScoredRestaurant } from '../types';

export type QuickPickRole = 'Best overall' | 'Closest reliable' | 'Best value';

const REVIEW_LOG_MAX = Math.log10(5000);

/**
 * Composite score — weights: rating 40% | reviews 30% | distance 20% | popularity 10%
 * Designed as a standalone function so future categories can use different formulas.
 */
export function scoreRestaurant(r: Restaurant, maxDistanceKm: number): number {
  const ratingScore = Math.max(0, (r.rating - 3.5) / 1.5) * 40;
  const reviewScore =
    Math.min(Math.log10(Math.max(r.reviewCount, 1)) / REVIEW_LOG_MAX, 1) * 30;
  const distanceScore = Math.max(0, 1 - r.distanceKm / maxDistanceKm) * 20;
  const popularityScore = (r.popularityScore / 10) * 10;
  return Math.round(Math.min(100, Math.max(0, ratingScore + reviewScore + distanceScore + popularityScore)));
}

/** Score and sort a restaurant list in descending score order */
export function rankRestaurants(restaurants: Restaurant[], maxDistanceKm: number): ScoredRestaurant[] {
  return restaurants
    .map((r) => ({ ...r, score: scoreRestaurant(r, maxDistanceKm) }))
    .sort((a, b) => b.score - a.score);
}

/**
 * Assign role labels to the top 3 quick picks based on their relative strengths.
 * picks[0] is always "Best overall". picks[1] and picks[2] get "Closest reliable"
 * (lower distanceKm) or "Best value" (lower priceLevel).
 */
export function assignQuickPickRoles(picks: ScoredRestaurant[]): QuickPickRole[] {
  if (picks.length === 0) return [];
  if (picks.length === 1) return ['Best overall'];

  const result: QuickPickRole[] = new Array(picks.length);
  result[0] = 'Best overall';

  if (picks.length === 2) {
    result[1] = picks[1].distanceKm < picks[0].distanceKm ? 'Closest reliable' : 'Best value';
    return result;
  }

  // Among picks[1] and picks[2]: closer one → Closest reliable, cheaper one → Best value
  const closerIdx = picks[1].distanceKm <= picks[2].distanceKm ? 1 : 2;
  const cheaperIdx = picks[1].priceLevel <= picks[2].priceLevel ? 1 : 2;

  if (closerIdx !== cheaperIdx) {
    result[closerIdx] = 'Closest reliable';
    result[cheaperIdx] = 'Best value';
  } else {
    // Same restaurant wins both — it gets Closest reliable; the other gets Best value
    result[closerIdx] = 'Closest reliable';
    result[closerIdx === 1 ? 2 : 1] = 'Best value';
  }
  return result;
}
