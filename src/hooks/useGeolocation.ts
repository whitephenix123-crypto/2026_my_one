/**
 * Custom React hook for obtaining the user's current geolocation
 * using the browser Geolocation API.
 *
 * Error scenarios:
 * - Permission denied: sets error to "위치 권한을 허용해 주세요."
 * - Position unavailable: sets error to "위치를 확인할 수 없습니다."
 * - Timeout: sets error to "위치 요청이 시간 초과되었습니다."
 */

import { useState, useCallback } from 'react';
import type { GeolocationState } from '../types/airQuality';

/**
 * Hook that returns the current geolocation state and a retry function.
 * @returns GeolocationState extended with a `retry` callback
 */
export function useGeolocation(): GeolocationState & { retry: () => void } {
  const [state, setState] = useState<GeolocationState>({
    coordinates: null,
    error: null,
    loading: false,
  });

  const fetchLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setState({
        coordinates: null,
        error: '이 브라우저는 위치 서비스를 지원하지 않습니다.',
        loading: false,
      });
      return;
    }

    setState({ coordinates: null, error: null, loading: true });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          coordinates: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
          error: null,
          loading: false,
        });
      },
      (error) => {
        let message: string;
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = '위치 권한을 허용해 주세요.';
            break;
          case error.POSITION_UNAVAILABLE:
            message = '위치를 확인할 수 없습니다.';
            break;
          case error.TIMEOUT:
            message = '위치 요청이 시간 초과되었습니다.';
            break;
          default:
            message = '위치를 가져오는 중 오류가 발생했습니다.';
        }
        setState({ coordinates: null, error: message, loading: false });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    );
  }, []);

  return { ...state, retry: fetchLocation };
}
