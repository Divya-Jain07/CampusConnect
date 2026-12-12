import React from 'react';
import {
  BookOpen,
  CalendarClock,
  ChevronRight,
  Clock,
  FileText,
  GraduationCap,
} from 'lucide-react';
import type { SupportRequest } from '../../types/navigation';
import { PriorityBadge, StatusBadge } from '../StatusBadges';

interface RequestRowProps {
  request: SupportRequest;
  onSelect: (id: string) => void;
}

function getCategoryStyle(category: string) {
  const lower = category.toLowerCase();
  if (lower.includes('financial') || lower.includes('scholarship')) {
    return {
      icon: GraduationCap,
      bg: 'bg-[#E9F3EB]',
      color: 'text-[#155B49]',
    };
  }
  if (lower.includes('exam') || lower.includes('academic')) {
    return {
      icon: CalendarClock,
      bg: 'bg-[#FFF3DB]',
      color: 'text-[#9A5B0A]',
    };
  }
  if (lower.includes('library')) {
    return {
      icon: BookOpen,
      bg: 'bg-[#EAF2F8]',
      color: 'text-[#1D5A8A]',
    };
  }
  return {
    icon: FileText,
    bg: 'bg-[#F2F2EE]',
    color: 'text-[#073B32]',
  };
}

export const RequestRow: React.FC<RequestRowProps> = ({
  request,
  onSelect,
}) => {
  const { icon: CatIcon, bg, color } = getCategoryStyle(request.category);

  const slaBadgeStyle =
    request.urgency === 'Critical' || request.urgency === 'High'
      ? 'bg-[#E9F3EB] text-[#073B32]'
      : 'bg-[#E9F3EB] text-[#155B49]';

  return (
    <button
      type="button"
      onClick={() => onSelect(request.id)}
      className="group flex w-full flex-col gap-3 px-5 py-4 text-left transition-colors hover:bg-[var(--cc-surface-subtle)]/75 sm:flex-row sm:items-center sm:justify-between focus:outline-none focus-visible:bg-[var(--cc-surface-subtle)]"
    >
      <div className="flex items-start gap-3.5 min-w-0">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${bg} ${color}`}
        >
          <CatIcon className="h-[18px] w-[18px]" strokeWidth={1.8} />
        </div>

        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-medium text-[var(--cc-text-muted)]">
              {request.id}
            </span>
            <PriorityBadge urgency={request.urgency} />
            <StatusBadge status={request.status} />
          </div>
          <p className="truncate text-[14px] font-semibold text-[var(--cc-text)]">
            {request.title}
          </p>
          <p className="flex items-center gap-1.5 text-xs text-[var(--cc-text-muted)]">
            <Clock className="h-3 w-3 shrink-0" />
            <span className="truncate">
              {request.department} · {request.updatedAt}
            </span>
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between sm:justify-end gap-3 pl-13 sm:pl-0">
        <span
          className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${slaBadgeStyle}`}
        >
          SLA: {request.slaRemaining}
        </span>
        <ChevronRight className="h-4 w-4 text-[var(--cc-text-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--cc-primary)]" />
      </div>
    </button>
  );
};
