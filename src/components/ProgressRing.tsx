interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  variant?: 'light' | 'brand';
  label?: string;
}

export function ProgressRing({
  percent,
  size = 68,
  strokeWidth = 6,
  variant = 'brand',
  label,
}: ProgressRingProps) {
  const safePercent = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safePercent / 100) * circumference;

  const trackColor =
    variant === 'light' ? 'rgba(255,255,255,0.22)' : '#E2E8F0';
  const strokeColor =
    variant === 'light'
      ? '#FFFFFF'
      : safePercent === 100
        ? '#047857'
        : '#1D4ED8';
  const textColor = variant === 'light' ? '#FFFFFF' : '#0F172A';

  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        flexShrink: 0,
        display: 'grid',
        placeItems: 'center',
      }}
      role="progressbar"
      aria-valuenow={safePercent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? `${safePercent}% complete`}
    >
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.35s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <span
        style={{
          position: 'absolute',
          fontSize: size >= 64 ? '0.95rem' : '0.74rem',
          fontWeight: 700,
          color: textColor,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {safePercent}%
      </span>
    </div>
  );
}
