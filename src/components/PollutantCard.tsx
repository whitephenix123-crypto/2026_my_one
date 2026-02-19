/**
 * PollutantCard component — displays a single pollutant's value, grade badge,
 * and a progress bar. Includes a hover tooltip with a description.
 */

import { useState } from 'react';
import { Info } from 'lucide-react';
import {
  getPollutantGrade,
  getGradeLabel,
  getGradeBadgeColor,
  getGradeBarColor,
  getProgressPercent,
} from '../utils/airQualityUtils';
import type { AirQualityData, PollutantInfo } from '../types/airQuality';

interface PollutantCardProps {
  pollutant: PollutantInfo;
  data: AirQualityData;
}

/**
 * Renders an individual pollutant measurement card with:
 * - Pollutant name, emoji, value, and unit
 * - Grade badge (좋음/보통/나쁨/매우나쁨)
 * - Visual progress bar
 * - Hover tooltip with a description
 */
export function PollutantCard({ pollutant, data }: PollutantCardProps) {
  const [tooltipVisible, setTooltipVisible] = useState(false);

  const value = data[pollutant.key] as number;
  const grade = getPollutantGrade(pollutant.key, value);
  const label = getGradeLabel(grade);
  const badgeColor = getGradeBadgeColor(grade);
  const barColor = getGradeBarColor(grade);
  const percent = getProgressPercent(value, pollutant.maxValue);

  return (
    <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 flex flex-col gap-3 hover:shadow-md transition-shadow">
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xl" role="img" aria-label={pollutant.name}>
            {pollutant.emoji}
          </span>
          <span className="font-semibold text-gray-800 dark:text-gray-100 text-sm">
            {pollutant.name}
          </span>
        </div>

        {/* Tooltip trigger */}
        <div className="relative">
          <button
            type="button"
            aria-label={`${pollutant.name} 설명 보기`}
            onMouseEnter={() => setTooltipVisible(true)}
            onMouseLeave={() => setTooltipVisible(false)}
            onFocus={() => setTooltipVisible(true)}
            onBlur={() => setTooltipVisible(false)}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none"
          >
            <Info className="w-4 h-4" />
          </button>

          {tooltipVisible && (
            <div
              role="tooltip"
              className="absolute right-0 top-6 z-10 w-56 rounded-lg bg-gray-900 dark:bg-gray-700 text-white text-xs p-3 shadow-xl leading-relaxed"
            >
              {pollutant.description}
            </div>
          )}
        </div>
      </div>

      {/* Value */}
      <div className="flex items-baseline gap-1.5">
        <span className="text-2xl font-bold text-gray-900 dark:text-white">
          {value.toFixed(1)}
        </span>
        <span className="text-xs text-gray-500 dark:text-gray-400">{pollutant.unit}</span>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
        <div
          className={`h-2 rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${percent}%` }}
          role="progressbar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={pollutant.maxValue}
          aria-label={`${pollutant.name} 농도`}
        />
      </div>

      {/* Grade badge */}
      <div>
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${badgeColor}`}
        >
          {label}
        </span>
      </div>
    </div>
  );
}
