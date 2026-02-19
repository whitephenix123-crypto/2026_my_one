/**
 * LoadingSpinner component — displays an animated circular spinner.
 * Used during geolocation detection, data fetching, and AI advice generation.
 */

interface LoadingSpinnerProps {
  /** Size class (Tailwind w-* h-* value without prefix). Default: "8" */
  size?: string;
  /** Additional class names */
  className?: string;
}

/**
 * Renders a circular CSS spinner with accessible ARIA attributes.
 */
export function LoadingSpinner({ size = '8', className = '' }: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-label="로딩 중"
      className={`inline-block w-${size} h-${size} border-4 border-current border-t-transparent rounded-full animate-spin ${className}`}
    />
  );
}
