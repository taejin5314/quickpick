import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';

export type PermissionStatus = 'undetermined' | 'granted' | 'denied';

export interface UserLocation {
  latitude: number;
  longitude: number;
}

export interface UseLocationResult {
  location: UserLocation | null;
  permissionStatus: PermissionStatus;
  isLoading: boolean;
  requestPermission: () => Promise<void>;
}

export function useLocation(): UseLocationResult {
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>('undetermined');
  const [isLoading, setIsLoading] = useState(true);

  const getPosition = useCallback(async () => {
    try {
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
    } catch {
      // position unavailable — keep location null
    }
  }, []);

  const requestPermission = useCallback(async () => {
    setIsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      const mapped: PermissionStatus = status === 'granted' ? 'granted' : 'denied';
      setPermissionStatus(mapped);
      if (status === 'granted') await getPosition();
    } catch {
      setPermissionStatus('denied');
    } finally {
      setIsLoading(false);
    }
  }, [getPosition]);

  useEffect(() => {
    (async () => {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status === 'granted') {
        setPermissionStatus('granted');
        await getPosition();
      } else {
        setPermissionStatus(status === 'denied' ? 'denied' : 'undetermined');
      }
      setIsLoading(false);
    })();
  }, [getPosition]);

  return { location, permissionStatus, isLoading, requestPermission };
}
