import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, FileText } from 'lucide-react';
import type { ComplaintFilter, SupportRequest } from '../../types/navigation';
import { StatisticsCard } from './StatisticsCard';

interface StatisticsGridProps {
  requests: SupportRequest[];
  loading?: boolean;
  onFilterNavigate: (filter: ComplaintFilter) => void;
}

export const StatisticsGrid: React.FC<StatisticsGridProps> = ({
  requests,
  loading = false,
  onFilterNavigate,
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-[96px] animate-pulse rounded-[var(--cc-radius-lg)] border border-[var(--cc-border)] bg-[var(--cc-card-bg)]"
          />
        ))}
      </div>
    );
  }

  const totalCount = requests.length;
  const pendingCount = requests.filter((r) => r.status !== 'Resolved').length;
  const resolvedCount = requests.filter((r) => r.status === 'Resolved').length;
  const priorityCount = requests.filter(
    (r) =>
      (r.urgency === 'Critical' || r.urgency === 'High') &&
      r.status !== 'Resolved'
  ).length;

  return (
    <section
      aria-label="Dashboard statistics"
      className="grid grid-cols-2 gap-4 lg:grid-cols-4"
    >
      <StatisticsCard
        label="Total Requests"
        value={totalCount}
        icon={FileText}
        dotColorClass="bg-[var(--cc-primary)]"
        onClick={() => onFilterNavigate('All')}
      />
      <StatisticsCard
        label="Pending Cases"
        value={pendingCount}
        icon={Clock}
        dotColorClass="bg-[#547C9B]"
        onClick={() => onFilterNavigate('Pending')}
      />
      <StatisticsCard
        label="Resolved Cases"
        value={resolvedCount}
        icon={CheckCircle2}
        dotColorClass="bg-[#367A59]"
        onClick={() => onFilterNavigate('Resolved')}
      />
      <StatisticsCard
        label="Priority Alerts"
        value={priorityCount}
        icon={AlertTriangle}
        dotColorClass="bg-[#BC5A50]"
        onClick={() => onFilterNavigate('Priority')}
      />
    </section>
  );
};
