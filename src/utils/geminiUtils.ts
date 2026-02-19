/**
 * Utility functions for calling the Gemini API to generate health advice
 * based on air quality data.
 *
 * Security: API Key is never logged to console.
 */

import type { AirQualityData } from '../types/airQuality';

/** Gemini API base URL */
const GEMINI_API_BASE =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

/** Gemini API response structure */
interface GeminiCandidate {
  content: {
    parts: { text: string }[];
  };
  finishReason: string;
}

interface GeminiApiResponse {
  candidates?: GeminiCandidate[];
  error?: {
    code: number;
    message: string;
    status: string;
  };
}

/**
 * Builds a Korean health advice prompt from air quality data.
 * @param data - Parsed air quality data
 */
function buildPrompt(data: AirQualityData): string {
  return `현재 공기질 데이터입니다: PM2.5: ${data.pm25.toFixed(1)}μg/m³, PM10: ${data.pm10.toFixed(1)}μg/m³, O3: ${data.ozone.toFixed(1)}μg/m³, NO2: ${data.nitrogenDioxide.toFixed(1)}μg/m³, SO2: ${data.sulphurDioxide.toFixed(1)}μg/m³, CO: ${data.carbonMonoxide.toFixed(1)}μg/m³, AQI: ${data.europeanAqi}. 이 수치를 바탕으로 오늘 외출 시 주의사항, 마스크 착용 여부, 환기 권장 여부, 민감군(노인/어린이/호흡기 질환자) 주의사항을 한국어로 친절하게 3-4문장으로 설명해주세요.`;
}

/**
 * Calls the Gemini API to generate Korean health advice based on air quality data.
 *
 * Error scenarios:
 * - Invalid API Key (HTTP 400/403): throws Error with message '유효하지 않은 API Key입니다. 다시 입력해주세요.'
 * - Network failure: throws Error with message '네트워크 오류가 발생했습니다.'
 * - Unexpected response: throws Error with message 'AI 응답을 처리할 수 없습니다.'
 *
 * @param apiKey - Gemini API Key from sessionStorage (never logged)
 * @param data - Air quality data to analyze
 * @returns Korean health advice string
 */
export async function fetchGeminiAdvice(
  apiKey: string,
  data: AirQualityData,
): Promise<string> {
  const prompt = buildPrompt(data);

  let response: Response;
  try {
    response = await fetch(`${GEMINI_API_BASE}?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          maxOutputTokens: 512,
          temperature: 0.7,
        },
      }),
    });
  } catch {
    throw new Error('네트워크 오류가 발생했습니다.');
  }

  const json: GeminiApiResponse = await response.json();

  // Handle API-level errors (invalid key, quota, etc.)
  if (!response.ok) {
    if (response.status === 400 || response.status === 403) {
      throw new Error('유효하지 않은 API Key입니다. 다시 입력해주세요.');
    }
    const message = json.error?.message ?? '알 수 없는 오류가 발생했습니다.';
    throw new Error(message);
  }

  const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('AI 응답을 처리할 수 없습니다.');
  }

  return text.trim();
}
