/**
 * Custom React hook for fetching air quality data from the Open-Meteo API
 * and reverse-geocoding the location name via Nominatim.
 *
 * Error scenarios:
 * - Network failure: sets error to "네트워크 오류가 발생했습니다."
 * - No data available: sets error to "현재 위치의 데이터를 불러올 수 없습니다."
 */

import { useState, useCallback } from 'react';
import type {
  Coordinates,
  AirQualityData,
  AirQualityState,
  OpenMeteoResponse,
  NominatimResponse,
} from '../types/airQuality';
import { getCurrentHourIndex } from '../utils/airQualityUtils';

const AIR_QUALITY_API = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const NOMINATIM_API = 'https://nominatim.openstreetmap.org/reverse';

/**
 * Fetches reverse geocoding data from Nominatim.
 * @param lat - Latitude
 * @param lon - Longitude
 * @returns Human-readable location name
 */
async function fetchLocationName(lat: number, lon: number): Promise<string> {
  try {
    const url = `${NOMINATIM_API}?lat=${lat}&lon=${lon}&format=json&accept-language=ko`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'AirQualityApp/1.0' },
    });
    if (!res.ok) return '알 수 없는 위치';
    const data: NominatimResponse = await res.json();
    const addr = data.address;
    return (
      addr.city ??
      addr.town ??
      addr.village ??
      addr.county ??
      addr.state ??
      data.display_name.split(',')[0] ??
      '알 수 없는 위치'
    );
  } catch {
    return '알 수 없는 위치';
  }
}

/**
 * Hook for fetching and managing air quality data.
 * Automatically fetches when coordinates change.
 *
 * @param coordinates - User's current coordinates (or null)
 * @returns AirQualityState with refresh callback
 */
export function useAirQuality(
  coordinates: Coordinates | null,
): AirQualityState & { refresh: () => void } {
  const [state, setState] = useState<AirQualityState>({
    data: null,
    locationName: null,
    error: null,
    loading: false,
    lastUpdated: null,
  });

  const fetchData = useCallback(async () => {
    if (!coordinates) return;

    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const params = new URLSearchParams({
        latitude: coordinates.latitude.toString(),
        longitude: coordinates.longitude.toString(),
        hourly: [
          'pm10',
          'pm2_5',
          'carbon_monoxide',
          'nitrogen_dioxide',
          'sulphur_dioxide',
          'ozone',
          'european_aqi',
        ].join(','),
        timezone: 'auto',
      });

      const [airRes, locationName] = await Promise.all([
        fetch(`${AIR_QUALITY_API}?${params}`),
        fetchLocationName(coordinates.latitude, coordinates.longitude),
      ]);

      if (!airRes.ok) {
        throw new Error('네트워크 오류가 발생했습니다.');
      }

      const json: OpenMeteoResponse = await airRes.json();
      const hourly = json.hourly;

      if (!hourly || !hourly.time || hourly.time.length === 0) {
        throw new Error('현재 위치의 데이터를 불러올 수 없습니다.');
      }

      const idx = getCurrentHourIndex(hourly.time);

      // Guard: ensure we have valid numbers (API can return null for some hours)
      const safeNum = (val: number | null | undefined): number =>
        val != null && isFinite(val) ? val : 0;

      const data: AirQualityData = {
        pm25: safeNum(hourly.pm2_5[idx]),
        pm10: safeNum(hourly.pm10[idx]),
        carbonMonoxide: safeNum(hourly.carbon_monoxide[idx]),
        nitrogenDioxide: safeNum(hourly.nitrogen_dioxide[idx]),
        sulphurDioxide: safeNum(hourly.sulphur_dioxide[idx]),
        ozone: safeNum(hourly.ozone[idx]),
        europeanAqi: safeNum(hourly.european_aqi[idx]),
        timestamp: hourly.time[idx],
      };

      setState({
        data,
        locationName,
        error: null,
        loading: false,
        lastUpdated: new Date(),
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : '데이터를 불러오는 중 오류가 발생했습니다.';
      setState((prev) => ({
        ...prev,
        error: message,
        loading: false,
      }));
    }
  }, [coordinates]);

  return { ...state, refresh: fetchData };
}
