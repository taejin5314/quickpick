import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchNearbyRestaurants } from '../services/api';
import { Restaurant } from '../types';
import { UserLocation } from './useLocation';

export interface UseRestaurantsResult {
  restaurants: Restaurant[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useRestaurants(location: UserLocation | null): UseRestaurantsResult {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fetchIdRef = useRef(0);

  const loadRestaurants = useCallback(async () => {
    if (!location) return;

    const id = ++fetchIdRef.current;
    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchNearbyRestaurants({
        lat: location.latitude,
        lng: location.longitude,
        radius: 10000, // fetch 10km, client filters down
      });
      if (id === fetchIdRef.current) setRestaurants(data.restaurants);
    } catch {
      if (id === fetchIdRef.current) {
        setError('Could not load restaurants. Check your connection and try again.');
      }
    } finally {
      if (id === fetchIdRef.current) setIsLoading(false);
    }
  }, [location]);

  useEffect(() => {
    loadRestaurants();
  }, [loadRestaurants]);

  return { restaurants, isLoading, error, refetch: loadRestaurants };
}
