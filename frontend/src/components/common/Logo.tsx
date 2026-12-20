import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
  light?: boolean;
  size?: 'sm' | 'md' | 'lg';
  compact?: boolean;
}

/**
 * Unofficial text-and-monogram BCET-inspired academic mark.
 * Uses Deep Forest Green and Warm Gold institutional styling.
 */
export const Logo: React.FC<LogoProps> = ({
  className = '',
  showText = true,
  light = false,
  size = 'md',
  compact = false,
}) => {
  const iconSizes = {
    sm: 'w-9 h-9',
    md: 'w-11 h-11',
    lg: 'w-12 h-12',
  };

  return (
    <div className={`flex items-center gap-3 min-w-0 ${className}`}>
      <div
        className={`${iconSizes[size]} rounded-xl flex items-center justify-center flex-shrink-0 border transition-transform duration-200 hover:scale-[1.03] ${
          light
            ? 'bg-bcet-forestLight/70 border-bcet-gold/50 text-bcet-gold'
            : 'bg-bcet-forest border-bcet-gold/40 text-bcet-gold'
        }`}
      >
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-[70%] h-[70%]"
          aria-hidden="true"
        >
          <path
            d="M20 4L34 9.5V19.5C34 28 27.6 34.4 20 36.8C12.4 34.4 6 28 6 19.5V9.5L20 4Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <text
            x="20"
            y="24.5"
            textAnchor="middle"
            fill={light ? '#F7F6F0' : '#FFFFFF'}
            fontSize="10.5"
            fontFamily="Playfair Display, Georgia, serif"
            fontWeight="700"
            letterSpacing="0.5"
          >
            BC
          </text>
          <line
            x1="13"
            y1="28"
            x2="27"
            y2="28"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col leading-tight min-w-0">
          <span
            className={`font-editorial font-bold tracking-tight ${
              compact
                ? 'text-sm truncate'
                : size === 'lg'
                ? 'text-base sm:text-lg'
                : size === 'sm'
                ? 'text-sm'
                : 'text-xs sm:text-[13px] lg:text-[14px]'
            } ${light ? 'text-white' : 'text-bcet-forest'}`}
          >
            {compact ? 'BCET Durgapur' : 'BENGAL COLLEGE OF ENGINEERING AND TECHNOLOGY'}
          </span>
          <span
            className={`text-[10.5px] sm:text-[11px] tracking-[0.14em] uppercase font-medium mt-0.5 truncate ${
              light ? 'text-bcet-gold' : 'text-bcet-emerald'
            }`}
          >
            Academic Automation System
          </span>
        </div>
      )}
    </div>
  );
};
