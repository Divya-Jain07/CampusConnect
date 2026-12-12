import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface StatisticsCardProps {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  dotColorClass: string;
  onClick: () => void;
}

export const StatisticsCard: React.FC<StatisticsCardProps> = ({
  label,
  value,
  icon: Icon,
  dotColorClass,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cc-theme-transition group flex w-full cursor-pointer flex-col justify-between rounded-[var(--cc-radius-lg)] border border-[var(--cc-border)] bg-[var(--cc-card-bg)] p-5 text-left shadow-[var(--cc-shadow-xs)] hover:border-[#C5C7BE] hover:shadow-[var(--cc-shadow-sm)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cc-primary)]/30"
    >
      <div className="flex w-full items-center justify-between">
        <span className="inline-flex items-center gap-2 text-xs font-medium text-[var(--cc-text-muted)]">
          <span className={`h-2 w-2 rounded-full ${dotColorClass}`} />
          {label}
        </span>
        <Icon
          className="h-4 w-4 text-[var(--cc-text-muted)] group-hover:text-[var(--cc-primary)] transition-colors"
          strokeWidth={1.75}
        />
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <span className="cc-metric-value">{value}</span>
        <ArrowUpRight className="h-3.5 w-3.5 text-[var(--cc-text-muted)] opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    </button>
  );
};
