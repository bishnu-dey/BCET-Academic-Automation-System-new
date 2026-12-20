import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: string;
  trendType?: 'positive' | 'negative' | 'neutral';
  color?: 'forest' | 'emerald' | 'gold' | 'amber' | 'rose' | 'neutral';
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  trendType = 'positive',
  color = 'forest',
}) => {
  const accentBar = {
    forest: 'bg-bcet-forest',
    emerald: 'bg-bcet-emerald',
    gold: 'bg-bcet-gold',
    amber: 'bg-amber-500',
    rose: 'bg-rose-600',
    neutral: 'bg-bcet-muted',
  };

  const iconStyles = {
    forest: 'bg-bcet-forest/10 text-bcet-forest',
    emerald: 'bg-bcet-emeraldSoft text-bcet-emerald',
    gold: 'bg-bcet-goldLight text-bcet-goldDark',
    amber: 'bg-amber-50 text-amber-700',
    rose: 'bg-rose-50 text-rose-700',
    neutral: 'bg-bcet-ivory text-bcet-muted',
  };

  const trendStyles = {
    positive: 'text-bcet-emeraldDark bg-bcet-emeraldSoft',
    negative: 'text-rose-700 bg-rose-50',
    neutral: 'text-bcet-muted bg-bcet-ivory',
  };

  return (
    <div className="editorial-card overflow-hidden flex flex-col justify-between group">
      <div className={`h-[3px] w-full ${accentBar[color]} transition-all duration-300`} />
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-bcet-muted truncate">
              {title}
            </p>
            <h3 className="font-editorial text-2xl sm:text-[26px] font-bold text-bcet-forest mt-1.5 tracking-tight tabular-nums">
              {value}
            </h3>
            {subtitle && (
              <p className="text-xs text-bcet-muted mt-1 truncate">{subtitle}</p>
            )}
          </div>
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-105 ${iconStyles[color]}`}
          >
            {icon}
          </div>
        </div>

        {trend && (
          <div className="mt-4 pt-3 border-t border-bcet-border/70 flex items-center gap-2">
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${trendStyles[trendType]}`}>
              {trend}
            </span>
            <span className="text-[11px] text-bcet-muted">current session</span>
          </div>
        )}
      </div>
    </div>
  );
};
