/**
 * AqiMainCard component — displays the primary European AQI value with
 * grade-based background color, location name, and last update time.
 */

import { MapPin, Clock } from 'lucide-react';
import { getEuropeanAqiInfo } from '../utils/airQualityUtils';
import type { AirQualityData } from '../types/airQuality';

interface AqiMainCardProps {
  data: AirQualityData;
  locationName: string | null;
  lastUpdated: Date | null;
}

/** Maps AQI grade to main card Tailwind gradient classes */
const gradeGradients: Record<string, string> = {
  good: 'from-green-400 to-green-600',
  moderate: 'from-yellow-300 to-yellow-500',
  poor: 'from-orange-400 to-orange-600',
  very_poor: 'from-red-500 to-red-700',
  hazardous: 'from-purple-600 to-purple-900',
};

/**
 * Formats a Date to a locale time string in Korean format.
 */
function formatTime(date: Date): string {
  return date.toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Renders the main large AQI card at the top of the dashboard.
 */
export function AqiMainCard({ data, locationName, lastUpdated }: AqiMainCardProps) {
  const info = getEuropeanAqiInfo(data.europeanAqi);
  const gradient = gradeGradients[info.grade] ?? gradeGradients.good;

  return (
    <div
      className={`rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-lg p-6 md:p-8`}
    >
      <div className="flex flex-col gap-4">
        {/* Location & update time */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5 text-white/90 text-sm font-medium">
            <MapPin className="w-4 h-4" />
            <span>{locationName ?? '위치 확인 중...'}</span>
          </div>
          {lastUpdated && (
            <div className="flex items-center gap-1.5 text-white/75 text-xs">
              <Clock className="w-3.5 h-3.5" />
              <span>업데이트: {formatTime(lastUpdated)}</span>
            </div>
          )}
        </div>

        {/* AQI value & grade */}
        <div className="flex items-end gap-4">
          <div>
            <p className="text-white/80 text-sm mb-1">European AQI</p>
            <div className="flex items-baseline gap-3">
              <span className="text-7xl font-bold leading-none">
                {data.europeanAqi}
              </span>
              <span className="text-2xl font-semibold text-white/90">
                {info.label}
              </span>
            </div>
          </div>
        </div>

        {/* Sub-description */}
        <p className="text-white/75 text-sm">
          {info.grade === 'good' && '공기질이 매우 양호합니다. 야외 활동을 즐기세요!'}
          {info.grade === 'moderate' && '공기질이 보통입니다. 민감한 분들은 주의하세요.'}
          {info.grade === 'poor' && '공기질이 나쁩니다. 외출 시 마스크를 착용하세요.'}
          {info.grade === 'very_poor' &&
            '공기질이 매우 나쁩니다. 불필요한 외출을 삼가세요.'}
          {info.grade === 'hazardous' &&
            '공기질이 위험 수준입니다. 외출을 자제하고 창문을 닫으세요.'}
        </p>
      </div>
    </div>
  );
}
