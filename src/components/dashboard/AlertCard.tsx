import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { SupportRequest } from '../../types/navigation';

interface AlertCardProps {
  alert: SupportRequest;
  onReview: (id: string) => void;
}

export const AlertCard: React.FC<AlertCardProps> = ({ alert, onReview }) => {
  const isCritical = alert.urgency === 'Critical';
  const borderClass = isCritical
    ? 'border-l-[3px] border-l-[#C94A3F]'
    : 'border-l-[3px] border-l-[#D99B26]';
  const slaPillClass = isCritical
    ? 'bg-[#FFF3DB] text-[#9A5B0A]'
    : 'bg-[#FFF3DB] text-[#9A5B0A]';

  return (
    <div
      className={`cc-theme-transition rounded-xl border border-[var(--cc-border)] ${borderClass} bg-[var(--cc-surface-subtle)]/70 p-4`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-medium text-[var(--cc-text-muted)]">
          {alert.id}
        </span>
        <span
          className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${slaPillClass}`}
        >
          SLA: {alert.slaRemaining}
        </span>
      </div>

      <p className="mt-2 text-[13px] font-semibold text-[var(--cc-text)] leading-snug">
        {alert.title}
      </p>

      <button
        type="button"
        onClick={() => onReview(alert.id)}
        className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--cc-primary)] hover:opacity-80 transition-colors"
      >
        <span>Review case</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
