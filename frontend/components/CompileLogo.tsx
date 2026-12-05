export interface CompileLogoMarkProps {
  width?: number;
  height?: number;
  strokeWidth?: number;
  className?: string;
}

export function CompileLogoMark({
  width = 28,
  height = 26,
  strokeWidth = 1.6,
  className,
}: CompileLogoMarkProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 28 26"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path d="M2 8V2H8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" />
      <path d="M20 2H26V8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" />
      <path d="M2 18V24H8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" />
      <path d="M20 24H26V18" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" />
      <path
        d="M8.5 8.5L13.5 13L8.5 17.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15 17.5H19.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );
}

const SIZE_MAP = {
  sm: { width: 20, height: 18, strokeWidth: 1.75, textClass: 'text-sm tracking-[0.14em]' },
  md: { width: 26, height: 24, strokeWidth: 1.6, textClass: 'text-base tracking-[0.16em]' },
  lg: { width: 34, height: 32, strokeWidth: 1.6, textClass: 'text-xl tracking-[0.18em]' },
} as const;

export interface CompileLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  label?: string;
  className?: string;
}

export function CompileLogo({
  size = 'md',
  showText = true,
  label = 'COMPILE',
  className = '',
}: CompileLogoProps) {
  const dims = SIZE_MAP[size];

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <CompileLogoMark
        width={dims.width}
        height={dims.height}
        strokeWidth={dims.strokeWidth}
        className="shrink-0"
      />
      {showText && (
        <span className={`font-semibold uppercase leading-none ${dims.textClass}`}>
          {label}
        </span>
      )}
    </span>
  );
}
