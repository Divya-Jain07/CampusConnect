import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => (
  <div className="px-6 py-12 text-center">
    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[var(--cc-accent-bg)] text-[var(--cc-primary)]">
      {icon}
    </div>
    <h3 className="mt-3 text-sm font-semibold text-[var(--cc-text)]">
      {title}
    </h3>
    <p className="mt-1 text-xs text-[var(--cc-text-muted)] max-w-sm mx-auto">
      {description}
    </p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

