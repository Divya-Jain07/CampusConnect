import React from 'react';
import { ArrowRight, Inbox, Zap } from 'lucide-react';
import type { SupportRequest } from '../../types/navigation';
import { RequestRow } from './RequestRow';

interface RecentRequestsProps {
  requests: SupportRequest[];
  loading?: boolean;
  onViewAll: () => void;
  onSelectRequest: (id: string) => void;
  onSubmitNew: () => void;
}

export const RecentRequests: React.FC<RecentRequestsProps> = ({
  requests,
  loading = false,
  onViewAll,
  onSelectRequest,
  onSubmitNew,
}) => {
  return (
    <section className="cc-theme-transition rounded-2xl border border-[var(--cc-border)] bg-[var(--cc-card-bg)] shadow-[0_1px_2px_rgba(23,33,43,0.03)]">
      <div className="flex items-center justify-between border-b border-[var(--cc-border)] px-5 py-4">
        <div className="flex items-center gap-2.5">
          <Zap className="h-4 w-4 text-[var(--cc-primary)]" />
          <div>
            <h2 className="text-[15px] font-semibold text-[var(--cc-text)]">
              Recent Student Requests
            </h2>
            <p className="text-xs text-[var(--cc-text-muted)]">
              Live status and AI-assigned department routing.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--cc-primary)] hover:opacity-80 transition-colors"
        >
          <span>View all</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {loading ? (
        <div className="divide-y divide-[var(--cc-border)] p-5 space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-14 animate-pulse rounded-lg bg-[var(--cc-surface-subtle)]" />
          ))}
        </div>
      ) : requests.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[var(--cc-accent-bg)] text-[var(--cc-primary)]">
            <Inbox className="h-5 w-5" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-[var(--cc-text)]">
            No requests yet
          </h3>
          <p className="mt-1 text-xs text-[var(--cc-text-muted)]">
            Your submitted requests will appear here.
          </p>
          <button
            type="button"
            onClick={onSubmitNew}
            className="mt-4 rounded-xl bg-[var(--cc-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--cc-primary-hover)] transition-colors"
          >
            Submit a Request
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[var(--cc-border)]">
          {requests.slice(0, 3).map((req) => (
            <RequestRow
              key={req.id}
              request={req}
              onSelect={onSelectRequest}
            />
          ))}
        </div>
      )}
    </section>
  );
};
