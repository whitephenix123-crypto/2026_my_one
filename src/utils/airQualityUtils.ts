/**
 * Utility functions for air quality grade determination, color mapping,
 * and data extraction from API responses.
 */

import type { AqiGrade, AqiGradeInfo, PollutantInfo } from '../types/airQuality';

/**
 * Determines the AQI grade from a European AQI numeric value.
 * European AQI scale: 1=Good, 2=Moderate, 3=Poor, 4=Very Poor, 5=Hazardous
 * @param aqi - European AQI value (1–5)
 * @returns AqiGrade string
 */
export function getEuropeanAqiGrade(aqi: number): AqiGrade {
  if (aqi <= 1) return 'good';
  if (aqi <= 2) return 'moderate';
  if (aqi <= 3) return 'poor';
  if (aqi <= 4) return 'very_poor';
  return 'hazardous';
}

/**
 * Returns display info for a European AQI grade.
 * @param aqi - European AQI value
 */
export function getEuropeanAqiInfo(aqi: number): AqiGradeInfo {
  const grade = getEuropeanAqiGrade(aqi);
  const map: Record<AqiGrade, AqiGradeInfo> = {
    good: {
      grade: 'good',
      label: '좋음',
      bgColor: 'bg-green-500',
      textColor: 'text-green-700',
      badgeColor: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    },
    moderate: {
      grade: 'moderate',
      label: '보통',
      bgColor: 'bg-yellow-400',
      textColor: 'text-yellow-700',
      badgeColor: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    },
    poor: {
      grade: 'poor',
      label: '나쁨',
      bgColor: 'bg-orange-500',
      textColor: 'text-orange-700',
      badgeColor: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    },
    very_poor: {
      grade: 'very_poor',
      label: '매우나쁨',
      bgColor: 'bg-red-600',
      textColor: 'text-red-700',
      badgeColor: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    },
    hazardous: {
      grade: 'hazardous',
      label: '위험',
      bgColor: 'bg-purple-700',
      textColor: 'text-purple-700',
      badgeColor: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    },
  };
  return map[grade];
}

/**
 * Returns the AQI grade for PM2.5 based on WHO thresholds.
 * Good: <10, Moderate: <25, Poor: <75, Very Poor: ≥75
 * @param value - PM2.5 concentration in μg/m³
 */
export function getPm25Grade(value: number): AqiGrade {
  if (value < 10) return 'good';
  if (value < 25) return 'moderate';
  if (value < 75) return 'poor';
  return 'very_poor';
}

/**
 * Returns the AQI grade for PM10 based on WHO thresholds.
 * Good: <20, Moderate: <50, Poor: <150, Very Poor: ≥150
 * @param value - PM10 concentration in μg/m³
 */
export function getPm10Grade(value: number): AqiGrade {
  if (value < 20) return 'good';
  if (value < 50) return 'moderate';
  if (value < 150) return 'poor';
  return 'very_poor';
}

/**
 * Returns the AQI grade for Ozone (O3).
 * Good: <60, Moderate: <120, Poor: <180, Very Poor: ≥180
 * @param value - O3 concentration in μg/m³
 */
export function getOzoneGrade(value: number): AqiGrade {
  if (value < 60) return 'good';
  if (value < 120) return 'moderate';
  if (value < 180) return 'poor';
  return 'very_poor';
}

/**
 * Returns the AQI grade for Nitrogen Dioxide (NO2).
 * Good: <40, Moderate: <100, Poor: <200, Very Poor: ≥200
 * @param value - NO2 concentration in μg/m³
 */
export function getNo2Grade(value: number): AqiGrade {
  if (value < 40) return 'good';
  if (value < 100) return 'moderate';
  if (value < 200) return 'poor';
  return 'very_poor';
}

/**
 * Returns the AQI grade for Sulphur Dioxide (SO2).
 * Good: <100, Moderate: <200, Poor: <350, Very Poor: ≥350
 * @param value - SO2 concentration in μg/m³
 */
export function getSo2Grade(value: number): AqiGrade {
  if (value < 100) return 'good';
  if (value < 200) return 'moderate';
  if (value < 350) return 'poor';
  return 'very_poor';
}

/**
 * Returns the AQI grade for Carbon Monoxide (CO).
 * Good: <4400, Moderate: <9400, Poor: <12400, Very Poor: ≥12400
 * @param value - CO concentration in μg/m³
 */
export function getCoGrade(value: number): AqiGrade {
  if (value < 4400) return 'good';
  if (value < 9400) return 'moderate';
  if (value < 12400) return 'poor';
  return 'very_poor';
}

/** Maps an AqiGrade to its Korean display label */
export function getGradeLabel(grade: AqiGrade): string {
  const labels: Record<AqiGrade, string> = {
    good: '좋음',
    moderate: '보통',
    poor: '나쁨',
    very_poor: '매우나쁨',
    hazardous: '위험',
  };
  return labels[grade];
}

/** Maps an AqiGrade to Tailwind badge classes */
export function getGradeBadgeColor(grade: AqiGrade): string {
  const colors: Record<AqiGrade, string> = {
    good: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    moderate: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    poor: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    very_poor: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    hazardous: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  };
  return colors[grade];
}

/** Maps an AqiGrade to Tailwind progress bar color class */
export function getGradeBarColor(grade: AqiGrade): string {
  const colors: Record<AqiGrade, string> = {
    good: 'bg-green-500',
    moderate: 'bg-yellow-400',
    poor: 'bg-orange-500',
    very_poor: 'bg-red-600',
    hazardous: 'bg-purple-700',
  };
  return colors[grade];
}

/**
 * Calculates the progress bar percentage for a pollutant value.
 * Clamps result between 0 and 100.
 * @param value - Current pollutant value
 * @param max - Maximum reference value (100%)
 */
export function getProgressPercent(value: number, max: number): number {
  return Math.min(100, Math.max(0, (value / max) * 100));
}

/**
 * Finds the index of the most recent data point from the hourly time array.
 * Returns the index of the last time entry that is not after the current time.
 * @param timeArray - ISO 8601 time strings from Open-Meteo API
 */
export function getCurrentHourIndex(timeArray: string[]): number {
  const now = new Date();
  let bestIndex = 0;
  for (let i = 0; i < timeArray.length; i++) {
    const t = new Date(timeArray[i]);
    if (t <= now) {
      bestIndex = i;
    } else {
      break;
    }
  }
  return bestIndex;
}

/** Static pollutant metadata used across the app */
export const POLLUTANTS: PollutantInfo[] = [
  {
    key: 'pm25',
    name: 'PM2.5',
    unit: 'μg/m³',
    emoji: '🔴',
    description: '초미세먼지 (지름 2.5μm 이하). 폐 깊숙이 침투해 호흡기·심혈관 질환을 유발합니다.',
    maxValue: 100,
  },
  {
    key: 'pm10',
    name: 'PM10',
    unit: 'μg/m³',
    emoji: '🟠',
    description: '미세먼지 (지름 10μm 이하). 기관지에 영향을 주며 호흡기 질환을 악화시킵니다.',
    maxValue: 200,
  },
  {
    key: 'ozone',
    name: 'O3 (오존)',
    unit: 'μg/m³',
    emoji: '🟡',
    description: '오존. 강한 산화력으로 폐와 기도를 자극하며 눈·코·목에 불쾌감을 줍니다.',
    maxValue: 240,
  },
  {
    key: 'nitrogenDioxide',
    name: 'NO2 (이산화질소)',
    unit: 'μg/m³',
    emoji: '🟢',
    description: '이산화질소. 주로 연소 과정에서 발생하며 기관지 점막을 자극합니다.',
    maxValue: 300,
  },
  {
    key: 'sulphurDioxide',
    name: 'SO2 (이산화황)',
    unit: 'μg/m³',
    emoji: '🔵',
    description: '이산화황. 화석 연료 연소로 발생하며 호흡기를 자극하고 산성비를 유발합니다.',
    maxValue: 500,
  },
  {
    key: 'carbonMonoxide',
    name: 'CO (일산화탄소)',
    unit: 'μg/m³',
    emoji: '⚫',
    description: '일산화탄소. 불완전 연소로 발생하며 혈중 산소 운반을 방해합니다.',
    maxValue: 15000,
  },
];

/**
 * Returns the grade function for a given pollutant key.
 * @param key - Pollutant key from AirQualityData
 */
export function getPollutantGrade(
  key: PollutantInfo['key'],
  value: number,
): AqiGrade {
  switch (key) {
    case 'pm25': return getPm25Grade(value);
    case 'pm10': return getPm10Grade(value);
    case 'ozone': return getOzoneGrade(value);
    case 'nitrogenDioxide': return getNo2Grade(value);
    case 'sulphurDioxide': return getSo2Grade(value);
    case 'carbonMonoxide': return getCoGrade(value);
    default: return 'good';
  }
}
