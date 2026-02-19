/**
 * TypeScript type definitions for the Air Quality application.
 */

/** Geolocation coordinates */
export interface Coordinates {
  latitude: number;
  longitude: number;
}

/** Raw hourly data returned by Open-Meteo Air Quality API */
export interface OpenMeteoHourlyData {
  time: string[];
  pm10: number[];
  pm2_5: number[];
  carbon_monoxide: number[];
  nitrogen_dioxide: number[];
  sulphur_dioxide: number[];
  ozone: number[];
  european_aqi: number[];
}

/** Raw API response from Open-Meteo Air Quality API */
export interface OpenMeteoResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  hourly_units: {
    time: string;
    pm10: string;
    pm2_5: string;
    carbon_monoxide: string;
    nitrogen_dioxide: string;
    sulphur_dioxide: string;
    ozone: string;
    european_aqi: string;
  };
  hourly: OpenMeteoHourlyData;
}

/** Parsed air quality data for a single time point */
export interface AirQualityData {
  pm25: number;
  pm10: number;
  carbonMonoxide: number;
  nitrogenDioxide: number;
  sulphurDioxide: number;
  ozone: number;
  europeanAqi: number;
  timestamp: string;
}

/** AQI grade level */
export type AqiGrade = 'good' | 'moderate' | 'poor' | 'very_poor' | 'hazardous';

/** AQI grade info with display data */
export interface AqiGradeInfo {
  grade: AqiGrade;
  label: string;
  bgColor: string;
  textColor: string;
  badgeColor: string;
}

/** Pollutant display info */
export interface PollutantInfo {
  key: keyof Pick<
    AirQualityData,
    'pm25' | 'pm10' | 'ozone' | 'nitrogenDioxide' | 'sulphurDioxide' | 'carbonMonoxide'
  >;
  name: string;
  unit: string;
  emoji: string;
  description: string;
  maxValue: number;
}

/** Nominatim reverse geocoding response */
export interface NominatimResponse {
  display_name: string;
  address: {
    city?: string;
    town?: string;
    village?: string;
    county?: string;
    state?: string;
    country?: string;
  };
}

/** Geolocation hook state */
export interface GeolocationState {
  coordinates: Coordinates | null;
  error: string | null;
  loading: boolean;
}

/** Air quality hook state */
export interface AirQualityState {
  data: AirQualityData | null;
  locationName: string | null;
  error: string | null;
  loading: boolean;
  lastUpdated: Date | null;
}

/** Gemini advice state */
export interface GeminiAdviceState {
  advice: string | null;
  error: string | null;
  loading: boolean;
}
