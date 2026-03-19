// ─────────────────────────────────────────────────────
// Core decision types — food-first, built to extend later
// ─────────────────────────────────────────────────────

export type PriceLevel = 1 | 2 | 3 | 4;
export type CategoryId = 'food' | 'webtoons' | 'weekend' | 'gifts';

/** Base interface shared by every future decision category */
export interface DecisionItem {
  id: string;
  categoryId: CategoryId;
  name: string;
}

/** Restaurant — concrete decision item for the food category */
export interface Restaurant extends DecisionItem {
  categoryId: 'food';
  cuisine: string;
  rating: number;       // 1.0–5.0
  reviewCount: number;
  distanceKm: number;
  priceLevel: PriceLevel;
  isChain: boolean;
  isOpenNow: boolean;
  latitude?: number;
  longitude?: number;
  address?: string;
  imageUrl?: string | null;
  photoUrls?: string[];
  placeId?: string;
  recommendationReason: string;
  description: string;
  popularityScore: number; // 1–10
  tags: string[];
}

/** Post-ranking restaurant with computed composite score */
export interface ScoredRestaurant extends Restaurant {
  score: number; // 0–100
}

/** Filter state for the food decision screen */
export interface FilterState {
  radiusKm: number;
  minRating: number;
  minReviews: number;
  priceLevels: PriceLevel[];
  cuisines: string[];
  hideChains: boolean;
  openNow: boolean;
}

/** Category config — controls Home screen chips and future routing */
export interface Category {
  id: CategoryId;
  label: string;
  emoji: string;
  available: boolean;
  description: string;
}
