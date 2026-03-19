import { Restaurant, FilterState, PriceLevel } from '../types';

export const DEFAULT_FILTERS: FilterState = {
  radiusKm: 10,
  minRating: 4.0,
  minReviews: 100,
  priceLevels: [],
  cuisines: [],
  hideChains: false,
  openNow: false,
};

export function applyFilters(restaurants: Restaurant[], filters: FilterState): Restaurant[] {
  return restaurants.filter((r) => {
    if (r.distanceKm > filters.radiusKm) return false;
    if (r.rating < filters.minRating) return false;
    if (r.reviewCount < filters.minReviews) return false;
    if (filters.priceLevels.length > 0 && !filters.priceLevels.includes(r.priceLevel)) return false;
    if (filters.cuisines.length > 0 && !filters.cuisines.includes(r.cuisine)) return false;
    if (filters.hideChains && r.isChain) return false;
    if (filters.openNow && !r.isOpenNow) return false;
    return true;
  });
}

export function getUniqueCuisines(restaurants: Restaurant[]): string[] {
  return Array.from(new Set(restaurants.map((r) => r.cuisine))).sort();
}

export const PRICE_LABELS: Record<PriceLevel, string> = {
  1: '₩',
  2: '₩₩',
  3: '₩₩₩',
  4: '₩₩₩₩',
};

export const RADIUS_OPTIONS = [1, 2, 3, 5, 10];
export const RATING_OPTIONS = [3.5, 4.0, 4.3, 4.5, 4.7];
export const REVIEW_OPTIONS = [50, 100, 300, 500, 1000];
