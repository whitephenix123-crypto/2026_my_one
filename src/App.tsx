/**
 * App — root component that orchestrates the full air quality dashboard.
 *
 * Flow:
 * 1. Check sessionStorage for existing Gemini API Key.
 * 2. If not found, show <ApiKeyInput />.
 * 3. Once key is provided, use geolocation to get coordinates.
 * 4. Fetch air quality data from Open-Meteo.
 * 5. Display <AqiMainCard />, pollutant grid, and <GeminiAdvice />.
 *
 * State management is intentionally kept in this single component
 * to avoid over-engineering for a single-page app.
 */

import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Wind, LogOut } from 'lucide-react';

import { ApiKeyInput } from './components/ApiKeyInput';
import { AqiMainCard } from './components/AqiMainCard';
import { PollutantCard } from './components/PollutantCard';
import { GeminiAdvice } from './components/GeminiAdvice';
import { LoadingSpinner } from './components/LoadingSpinner';

import { useGeolocation } from './hooks/useGeolocation';
import { useAirQuality } from './hooks/useAirQuality';

import { POLLUTANTS } from './utils/airQualityUtils';

const SESSION_KEY = 'gemini_api_key';

/** Retrieves the API Key from sessionStorage (never from localStorage). */
function getStoredApiKey(): string | null {
  return sessionStorage.getItem(SESSION_KEY);
}

/** Saves the API Key to sessionStorage only. */
function storeApiKey(key: string): void {
  sessionStorage.setItem(SESSION_KEY, key);
}

/** Removes the API Key from sessionStorage. */
function clearApiKey(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

/** Simple toast notification state */
interface Toast {
  id: number;
  message: string;
  type: 'error' | 'success';
}

/**
 * Root application component.
 */
export default function App() {
  const [apiKey, setApiKey] = useState<string | null>(getStoredApiKey);
  const [invalidKey, setInvalidKey] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  // --- Geolocation ---
  const geo = useGeolocation();

  // Start location fetch on mount (and when user retries)
  useEffect(() => {
    if (apiKey) {
      geo.retry();
    }
    // geo.retry is stable (useCallback) — intentionally not in deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey]);

  // --- Air quality data ---
  const aq = useAirQuality(geo.coordinates);

  // Fetch air quality whenever coordinates change or refreshKey bumps
  useEffect(() => {
    if (geo.coordinates) {
      aq.refresh();
    }
    // aq.refresh and geo.coordinates — coordinates change triggers re-fetch
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo.coordinates, refreshKey]);

  // --- Toast helpers ---
  const showToast = useCallback((message: string, type: Toast['type'] = 'error') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  // Show toast on air quality error
  useEffect(() => {
    if (aq.error) showToast(aq.error);
  }, [aq.error, showToast]);

  // --- Handlers ---
  function handleKeySubmit(key: string) {
    storeApiKey(key);
    setApiKey(key);
    setInvalidKey(false);
  }

  function handleInvalidKey() {
    clearApiKey();
    setApiKey(null);
    setInvalidKey(true);
  }

  function handleLogout() {
    clearApiKey();
    setApiKey(null);
    setInvalidKey(false);
  }

  function handleRefresh() {
    setRefreshKey((k) => k + 1);
  }

  const isRefreshing = aq.loading || geo.loading;

  // --- Render: API Key screen ---
  if (!apiKey) {
    return <ApiKeyInput onKeySubmit={handleKeySubmit} invalidKey={invalidKey} />;
  }

  // --- Render: Main dashboard ---
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white">
      {/* Top navigation bar */}
      <header className="sticky top-0 z-20 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wind className="w-5 h-5 text-blue-500" />
            <span className="font-bold text-base">공기질 AI 모니터</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-lg px-3 py-1.5"
              aria-label="데이터 새로고침"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">새로고침</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition focus:outline-none focus:ring-2 focus:ring-red-500 rounded-lg px-3 py-1.5"
              aria-label="API Key 초기화 및 로그아웃"
              title="API Key 초기화"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">초기화</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Geolocation loading */}
        {geo.loading && (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <LoadingSpinner size="10" className="text-blue-500" />
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              현재 위치를 감지하는 중...
            </p>
          </div>
        )}

        {/* Geolocation error */}
        {!geo.loading && geo.error && (
          <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
            <p className="text-red-500 font-medium">{geo.error}</p>
            <button
              type="button"
              onClick={geo.retry}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              다시 시도
            </button>
          </div>
        )}

        {/* Air quality loading (initial load only) */}
        {geo.coordinates && aq.loading && !aq.data && (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <LoadingSpinner size="10" className="text-blue-500" />
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              공기질 데이터를 불러오는 중...
            </p>
          </div>
        )}

        {/* Air quality error (no data at all) */}
        {geo.coordinates && !aq.loading && aq.error && !aq.data && (
          <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
            <p className="text-red-500 font-medium">{aq.error}</p>
            <button
              type="button"
              onClick={handleRefresh}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              다시 시도
            </button>
          </div>
        )}

        {/* Dashboard — shown when data is available */}
        {aq.data && (
          <>
            {/* Main AQI card */}
            <AqiMainCard
              data={aq.data}
              locationName={aq.locationName}
              lastUpdated={aq.lastUpdated}
            />

            {/* Pollutant grid */}
            <section>
              <h2 className="text-base font-semibold text-gray-700 dark:text-gray-300 mb-3">
                상세 오염물질
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {POLLUTANTS.map((pollutant) => (
                  <PollutantCard
                    key={pollutant.key}
                    pollutant={pollutant}
                    data={aq.data!}
                  />
                ))}
              </div>
            </section>

            {/* Gemini AI advice */}
            <GeminiAdvice
              key={refreshKey}
              apiKey={apiKey}
              data={aq.data}
              onInvalidKey={handleInvalidKey}
            />
          </>
        )}
      </main>

      {/* Toast container */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              role="alert"
              className={`px-4 py-3 rounded-lg shadow-lg text-sm text-white max-w-xs ${
                toast.type === 'error' ? 'bg-red-600' : 'bg-green-600'
              }`}
            >
              {toast.message}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
