import { Restaurant } from '../types';

const API_BASE = (
  (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000')
).replace(/\/$/, '');

export interface NearbySearchParams {
  lat: number;
  lng: number;
  radius?: number; // metres, default 5000
}

export interface NearbySearchResponse {
  restaurants: Restaurant[];
  location: { lat: number; lng: number };
}

function fetchWithTimeout(url: string, ms: number): Promise<Response> {
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('Request timed out')), ms),
  );
  return Promise.race([fetch(url, { headers: { Accept: 'application/json' } }), timeout]);
}

export async function fetchNearbyRestaurants(
  params: NearbySearchParams,
): Promise<NearbySearchResponse> {
  const { lat, lng, radius = 5000 } = params;
  const url = new URL(`${API_BASE}/api/restaurants/nearby`);
  url.searchParams.set('lat', String(lat));
  url.searchParams.set('lng', String(lng));
  url.searchParams.set('radius', String(radius));

  const res = await fetchWithTimeout(url.toString(), 10000);
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}

export async function fetchRestaurantDetails(
  placeId: string,
  lat: number,
  lng: number,
): Promise<Restaurant> {
  const url = new URL(`${API_BASE}/api/restaurants/${encodeURIComponent(placeId)}`);
  url.searchParams.set('lat', String(lat));
  url.searchParams.set('lng', String(lng));

  const res = await fetchWithTimeout(url.toString(), 10000);
  if (!res.ok) throw new Error(`API ${res.status}`);
  const data = await res.json();
  return data.restaurant;
}
