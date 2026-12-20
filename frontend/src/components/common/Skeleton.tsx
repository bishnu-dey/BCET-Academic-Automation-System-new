import React from 'react';

export const SkeletonLine: React.FC<{ className?: string }> = ({ className = 'h-4 w-full' }) => (
  <div className={`skeleton rounded-md ${className}`} />
);

export const StatCardSkeleton: React.FC = () => (
  <div className="bg-white border border-bcet-border rounded-2xl p-5 space-y-3">
    <div className="flex items-start justify-between">
      <div className="space-y-2 flex-1">
        <SkeletonLine className="h-3.5 w-24" />
        <SkeletonLine className="h-7 w-16" />
      </div>
      <div className="skeleton w-10 h-10 rounded-xl flex-shrink-0" />
    </div>
    <SkeletonLine className="h-3 w-28" />
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number; cols?: number }> = ({
  rows = 4,
  cols = 5,
}) => (
  <div className="bg-white border border-bcet-border rounded-2xl overflow-hidden">
    <div className="p-4 border-b border-bcet-border bg-bcet-ivory/60">
      <SkeletonLine className="h-4 w-44" />
    </div>
    <div className="divide-y divide-bcet-border/70">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="p-4 grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {Array.from({ length: cols }).map((__, c) => (
            <SkeletonLine key={c} className="h-4 w-full" />
          ))}
        </div>
      ))}
    </div>
  </div>
);
