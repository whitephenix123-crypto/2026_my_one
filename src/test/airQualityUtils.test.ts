/**
 * Unit tests for airQualityUtils.ts
 *
 * Covers:
 * - getPm25Grade: boundary values for all four grades
 * - getPm10Grade: boundary values for all four grades
 * - getOzoneGrade: boundary values
 * - getNo2Grade: boundary values
 * - getSo2Grade: boundary values
 * - getCoGrade: boundary values
 * - getEuropeanAqiGrade: full scale 1–5
 * - getCurrentHourIndex: returns correct index for current time
 * - getProgressPercent: clamps values between 0–100
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  getPm25Grade,
  getPm10Grade,
  getOzoneGrade,
  getNo2Grade,
  getSo2Grade,
  getCoGrade,
  getEuropeanAqiGrade,
  getCurrentHourIndex,
  getProgressPercent,
  getGradeLabel,
  getGradeBadgeColor,
  getGradeBarColor,
} from '../utils/airQualityUtils';

// ---------------------------------------------------------------------------
// PM2.5 grade tests (WHO thresholds: <10 good, <25 moderate, <75 poor, ≥75 very_poor)
// ---------------------------------------------------------------------------
describe('getPm25Grade', () => {
  it('returns "good" for value below 10', () => {
    expect(getPm25Grade(0)).toBe('good');
    expect(getPm25Grade(9.9)).toBe('good');
  });

  it('returns "good" at boundary 0', () => {
    expect(getPm25Grade(0)).toBe('good');
  });

  it('returns "moderate" at boundary 10', () => {
    expect(getPm25Grade(10)).toBe('moderate');
  });

  it('returns "moderate" for value between 10 and 24.9', () => {
    expect(getPm25Grade(15)).toBe('moderate');
    expect(getPm25Grade(24.9)).toBe('moderate');
  });

  it('returns "poor" at boundary 25', () => {
    expect(getPm25Grade(25)).toBe('poor');
  });

  it('returns "poor" for value between 25 and 74.9', () => {
    expect(getPm25Grade(50)).toBe('poor');
    expect(getPm25Grade(74.9)).toBe('poor');
  });

  it('returns "very_poor" at boundary 75', () => {
    expect(getPm25Grade(75)).toBe('very_poor');
  });

  it('returns "very_poor" for high values', () => {
    expect(getPm25Grade(100)).toBe('very_poor');
    expect(getPm25Grade(999)).toBe('very_poor');
  });
});

// ---------------------------------------------------------------------------
// PM10 grade tests (thresholds: <20 good, <50 moderate, <150 poor, ≥150 very_poor)
// ---------------------------------------------------------------------------
describe('getPm10Grade', () => {
  it('returns "good" for value below 20', () => {
    expect(getPm10Grade(0)).toBe('good');
    expect(getPm10Grade(19.9)).toBe('good');
  });

  it('returns "moderate" at boundary 20', () => {
    expect(getPm10Grade(20)).toBe('moderate');
  });

  it('returns "moderate" for value between 20 and 49.9', () => {
    expect(getPm10Grade(35)).toBe('moderate');
    expect(getPm10Grade(49.9)).toBe('moderate');
  });

  it('returns "poor" at boundary 50', () => {
    expect(getPm10Grade(50)).toBe('poor');
  });

  it('returns "poor" for value between 50 and 149.9', () => {
    expect(getPm10Grade(100)).toBe('poor');
    expect(getPm10Grade(149.9)).toBe('poor');
  });

  it('returns "very_poor" at boundary 150', () => {
    expect(getPm10Grade(150)).toBe('very_poor');
  });

  it('returns "very_poor" for high values', () => {
    expect(getPm10Grade(200)).toBe('very_poor');
  });
});

// ---------------------------------------------------------------------------
// Ozone grade tests (thresholds: <60, <120, <180, ≥180)
// ---------------------------------------------------------------------------
describe('getOzoneGrade', () => {
  it('returns "good" below 60', () => {
    expect(getOzoneGrade(0)).toBe('good');
    expect(getOzoneGrade(59.9)).toBe('good');
  });

  it('returns "moderate" at boundary 60', () => {
    expect(getOzoneGrade(60)).toBe('moderate');
  });

  it('returns "poor" at boundary 120', () => {
    expect(getOzoneGrade(120)).toBe('poor');
  });

  it('returns "very_poor" at boundary 180', () => {
    expect(getOzoneGrade(180)).toBe('very_poor');
  });
});

// ---------------------------------------------------------------------------
// NO2 grade tests (thresholds: <40, <100, <200, ≥200)
// ---------------------------------------------------------------------------
describe('getNo2Grade', () => {
  it('returns "good" below 40', () => {
    expect(getNo2Grade(0)).toBe('good');
    expect(getNo2Grade(39.9)).toBe('good');
  });

  it('returns "moderate" at boundary 40', () => {
    expect(getNo2Grade(40)).toBe('moderate');
  });

  it('returns "poor" at boundary 100', () => {
    expect(getNo2Grade(100)).toBe('poor');
  });

  it('returns "very_poor" at boundary 200', () => {
    expect(getNo2Grade(200)).toBe('very_poor');
  });
});

// ---------------------------------------------------------------------------
// SO2 grade tests (thresholds: <100, <200, <350, ≥350)
// ---------------------------------------------------------------------------
describe('getSo2Grade', () => {
  it('returns "good" below 100', () => {
    expect(getSo2Grade(0)).toBe('good');
    expect(getSo2Grade(99.9)).toBe('good');
  });

  it('returns "moderate" at boundary 100', () => {
    expect(getSo2Grade(100)).toBe('moderate');
  });

  it('returns "poor" at boundary 200', () => {
    expect(getSo2Grade(200)).toBe('poor');
  });

  it('returns "very_poor" at boundary 350', () => {
    expect(getSo2Grade(350)).toBe('very_poor');
  });
});

// ---------------------------------------------------------------------------
// CO grade tests (thresholds: <4400, <9400, <12400, ≥12400)
// ---------------------------------------------------------------------------
describe('getCoGrade', () => {
  it('returns "good" below 4400', () => {
    expect(getCoGrade(0)).toBe('good');
    expect(getCoGrade(4399.9)).toBe('good');
  });

  it('returns "moderate" at boundary 4400', () => {
    expect(getCoGrade(4400)).toBe('moderate');
  });

  it('returns "poor" at boundary 9400', () => {
    expect(getCoGrade(9400)).toBe('poor');
  });

  it('returns "very_poor" at boundary 12400', () => {
    expect(getCoGrade(12400)).toBe('very_poor');
  });

  it('returns "very_poor" for extremely high values', () => {
    expect(getCoGrade(99999)).toBe('very_poor');
  });
});

// ---------------------------------------------------------------------------
// European AQI grade tests (scale: 1–5)
// ---------------------------------------------------------------------------
describe('getEuropeanAqiGrade', () => {
  it('returns "good" for AQI 1', () => {
    expect(getEuropeanAqiGrade(1)).toBe('good');
  });

  it('returns "moderate" for AQI 2', () => {
    expect(getEuropeanAqiGrade(2)).toBe('moderate');
  });

  it('returns "poor" for AQI 3', () => {
    expect(getEuropeanAqiGrade(3)).toBe('poor');
  });

  it('returns "very_poor" for AQI 4', () => {
    expect(getEuropeanAqiGrade(4)).toBe('very_poor');
  });

  it('returns "hazardous" for AQI 5', () => {
    expect(getEuropeanAqiGrade(5)).toBe('hazardous');
  });

  it('returns "good" for AQI 0 (below minimum)', () => {
    expect(getEuropeanAqiGrade(0)).toBe('good');
  });

  it('returns "hazardous" for AQI above 5', () => {
    expect(getEuropeanAqiGrade(10)).toBe('hazardous');
  });
});

// ---------------------------------------------------------------------------
// getCurrentHourIndex tests
// ---------------------------------------------------------------------------
describe('getCurrentHourIndex', () => {
  beforeEach(() => {
    // Fix time to 2026-02-19T15:30:00Z
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-02-19T15:30:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns the index of the last time entry not exceeding current time', () => {
    const times = [
      '2026-02-19T13:00',
      '2026-02-19T14:00',
      '2026-02-19T15:00',
      '2026-02-19T16:00', // future
      '2026-02-19T17:00', // future
    ];
    expect(getCurrentHourIndex(times)).toBe(2);
  });

  it('returns 0 when only the first entry is in the past', () => {
    const times = [
      '2026-02-19T14:00',
      '2026-02-19T16:00',
    ];
    expect(getCurrentHourIndex(times)).toBe(0);
  });

  it('returns last index when all entries are in the past', () => {
    const times = [
      '2026-02-19T10:00',
      '2026-02-19T11:00',
      '2026-02-19T12:00',
    ];
    expect(getCurrentHourIndex(times)).toBe(2);
  });

  it('returns 0 for a single-entry array', () => {
    expect(getCurrentHourIndex(['2026-02-19T15:00'])).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// getProgressPercent tests
// ---------------------------------------------------------------------------
describe('getProgressPercent', () => {
  it('returns correct percentage', () => {
    expect(getProgressPercent(50, 100)).toBe(50);
    expect(getProgressPercent(25, 100)).toBe(25);
  });

  it('clamps to 100 when value exceeds max', () => {
    expect(getProgressPercent(200, 100)).toBe(100);
  });

  it('clamps to 0 when value is negative', () => {
    expect(getProgressPercent(-10, 100)).toBe(0);
  });

  it('returns 0 when value is 0', () => {
    expect(getProgressPercent(0, 100)).toBe(0);
  });

  it('returns 100 when value equals max', () => {
    expect(getProgressPercent(100, 100)).toBe(100);
  });
});

// ---------------------------------------------------------------------------
// getGradeLabel tests
// ---------------------------------------------------------------------------
describe('getGradeLabel', () => {
  it('returns correct Korean labels for each grade', () => {
    expect(getGradeLabel('good')).toBe('좋음');
    expect(getGradeLabel('moderate')).toBe('보통');
    expect(getGradeLabel('poor')).toBe('나쁨');
    expect(getGradeLabel('very_poor')).toBe('매우나쁨');
    expect(getGradeLabel('hazardous')).toBe('위험');
  });
});

// ---------------------------------------------------------------------------
// getGradeBadgeColor and getGradeBarColor smoke tests
// ---------------------------------------------------------------------------
describe('getGradeBadgeColor', () => {
  it('returns non-empty strings for all grades', () => {
    const grades = ['good', 'moderate', 'poor', 'very_poor', 'hazardous'] as const;
    grades.forEach((g) => {
      expect(getGradeBadgeColor(g)).toBeTruthy();
    });
  });
});

describe('getGradeBarColor', () => {
  it('returns non-empty strings for all grades', () => {
    const grades = ['good', 'moderate', 'poor', 'very_poor', 'hazardous'] as const;
    grades.forEach((g) => {
      expect(getGradeBarColor(g)).toBeTruthy();
    });
  });
});
