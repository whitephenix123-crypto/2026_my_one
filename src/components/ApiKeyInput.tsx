/**
 * ApiKeyInput component — full-screen form for entering a Gemini API Key.
 *
 * Security notes:
 * - Key is stored ONLY in sessionStorage, never in localStorage.
 * - Key is never logged to console.
 * - Input type="password" prevents shoulder-surfing.
 */

import { useState } from 'react';
import { KeyRound, ShieldCheck } from 'lucide-react';

interface ApiKeyInputProps {
  /** Called when the user submits a valid (non-empty) API Key */
  onKeySubmit: (key: string) => void;
  /** If true, shows an "invalid key" error banner */
  invalidKey?: boolean;
}

/**
 * Renders the API Key entry screen shown on first load or after an invalid key error.
 */
export function ApiKeyInput({ onKeySubmit, invalidKey = false }: ApiKeyInputProps) {
  const [key, setKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [touched, setTouched] = useState(false);

  const isEmpty = key.trim().length === 0;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!isEmpty) {
      onKeySubmit(key.trim());
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900 mb-4">
            <KeyRound className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            공기질 AI 모니터
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Gemini API Key를 입력하여 AI 건강 조언을 받아보세요
          </p>
        </div>

        {/* Invalid key error banner */}
        {invalidKey && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-400 text-sm text-center">
            유효하지 않은 API Key입니다. 다시 입력해주세요.
          </div>
        )}

        {/* Form card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 space-y-4"
        >
          <div>
            <label
              htmlFor="api-key"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Gemini API Key
            </label>
            <div className="relative">
              <input
                id="api-key"
                type={showKey ? 'text' : 'password'}
                value={key}
                onChange={(e) => setKey(e.target.value)}
                onBlur={() => setTouched(true)}
                placeholder="AIza..."
                autoComplete="off"
                className={`w-full px-4 py-3 pr-12 rounded-lg border text-sm bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
                  touched && isEmpty
                    ? 'border-red-400 dark:border-red-500'
                    : 'border-gray-300 dark:border-gray-600'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-xs font-medium"
                aria-label={showKey ? 'API Key 숨기기' : 'API Key 표시'}
              >
                {showKey ? '숨기기' : '표시'}
              </button>
            </div>
            {touched && isEmpty && (
              <p className="mt-1 text-xs text-red-500">API Key를 입력해주세요.</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold rounded-lg transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
          >
            저장하고 시작하기
          </button>

          {/* Security notice */}
          <div className="flex items-start gap-2 pt-2 text-xs text-gray-500 dark:text-gray-400">
            <ShieldCheck className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
            <span>
              API Key는 세션 동안만 브라우저 메모리(sessionStorage)에 안전하게 저장되며,
              서버로 전송되거나 다른 곳에 기록되지 않습니다.
            </span>
          </div>
        </form>

        <p className="mt-4 text-center text-xs text-gray-400 dark:text-gray-500">
          API Key가 없으신가요?{' '}
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:underline"
          >
            Google AI Studio
          </a>
          에서 무료로 발급받으세요.
        </p>
      </div>
    </div>
  );
}
