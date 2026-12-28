import { useId } from 'react';

/**
 * JobConnect brand logo mark:
 * Combines a briefcase handle & frame with two interlocking link halves.
 */
export default function BrandLogo({ size = 34, variant = 'badge', className = '' }) {
  const gradId = useId();

  if (variant === 'mark') {
    return (
      <svg
        className={className}
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M15 12V9.75C15 8.507 16.007 7.5 17.25 7.5H22.75C23.993 7.5 25 8.507 25 9.75V12"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M18 14.5H12C9.239 14.5 7 16.739 7 19.5V25.5C7 28.261 9.239 30.5 12 30.5H18"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M22 30.5H28C30.761 30.5 33 28.261 33 25.5V19.5C33 16.739 30.761 14.5 28 14.5H22"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.82"
        />
        <path
          d="M14.75 22.5H25.25"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="55%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="10" fill={`url(#${gradId})`} />
      <path
        d="M15.5 13.5V11.5C15.5 10.395 16.395 9.5 17.5 9.5H22.5C23.605 9.5 24.5 10.395 24.5 11.5V13.5"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M18.25 15.5H13.25C10.903 15.5 9 17.403 9 19.75V24.25C9 26.597 10.903 28.5 13.25 28.5H18.25"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M21.75 28.5H26.75C29.097 28.5 31 26.597 31 24.25V19.75C31 17.403 29.097 15.5 26.75 15.5H21.75"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M15.5 22H24.5"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
