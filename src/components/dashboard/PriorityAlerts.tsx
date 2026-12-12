import React from 'react';
import { Bell, CheckCircle2 } from 'lucide-react';
import type { SupportRequest } from '../../types/navigation';
import { AlertCard } from './AlertCard';

interface PriorityAlertsProps {
  requests: SupportRequest[];
  loading?: boolean;
  onReviewCase: (id: string) => void;
}

export const PriorityAlerts: React.FC<PriorityAlertsProps> = ({
  requests,
  loading = false,
  onReviewCase,
}) => {
  const alerts = requests
    .filter(
      (r) =>
        (r.urgency === 'Critical' || r.urgency === 'High') &&
        r.status !== 'Resolved'
    )
    .sort((a, b) => (a.urgency === 'Critical' && b.urgency !== 'Critical' ? -1 : 1));

  return (
    <section className="cc-theme-transition rounded-2xl border border-[var(--cc-border)] bg-[var(--cc-card-bg)] p-5 shadow-[0_1px_2px_rgba(23,33,43,0.03)]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-[var(--cc-primary)]" />
          <h2 className="text-[15px] font-semibold text-[var(--cc-text)]">
            Priority Alerts
          </h2>
        </div>
        <span className="rounded-md bg-[#FCEAE7] px-2 py-0.5 text-[11px] font-semibold text-[#A62B21]">
          {alerts.length} active
        </span>
      </div>

      {loading ? (
        <div className="mt-4 space-y-3">
          {[0, 1].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-[var(--cc-surface-subtle)]" />
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <div className="mt-6 rounded-xl border border-[var(--cc-border)] bg-[var(--cc-surface-subtle)]/60 p-5 text-center">
          <CheckCircle2 className="mx-auto h-5 w-5 text-[var(--cc-primary)]" />
          <p className="mt-2 text-xs font-semibold text-[var(--cc-text)]">
            No urgent alerts
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--cc-text-muted)]">
            All priority cases are currently resolved.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {alerts.map((alert) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              onReview={onReviewCase}
            />
          ))}
        </div>
      )}
    </section>
  );
};
