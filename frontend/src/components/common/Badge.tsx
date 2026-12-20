import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'primary' | 'gold';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'sm',
  className = '',
}) => {
  const variantStyles = {
    success: 'bg-bcet-emeraldSoft text-bcet-emeraldDark border-bcet-emerald/25',
    warning: 'bg-amber-50 text-amber-800 border-amber-200/90',
    danger: 'bg-rose-50 text-rose-700 border-rose-200/90',
    info: 'bg-bcet-goldLight text-bcet-forest border-bcet-gold/40',
    primary: 'bg-bcet-forest/10 text-bcet-forest border-bcet-forest/20',
    gold: 'bg-bcet-goldLight text-bcet-forestDark border-bcet-gold/50',
    neutral: 'bg-bcet-ivory text-bcet-muted border-bcet-border',
  };

  const sizeStyles = {
    sm: 'text-[11px] px-2.5 py-0.5 tracking-wide',
    md: 'text-xs px-3 py-1 tracking-wide',
  };

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full border whitespace-nowrap ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {children}
    </span>
  );
};
