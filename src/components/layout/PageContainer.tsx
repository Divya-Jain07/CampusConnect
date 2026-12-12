import React from 'react';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
}

interface PageContainerProps {
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export const PageContainer: React.FC<PageContainerProps> = ({
  breadcrumbs,
  actions,
  children,
}) => {
  return (
    <div className="mx-auto max-w-[1260px] space-y-6">
      {(breadcrumbs || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {breadcrumbs && (
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs">
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={crumb.label}>
                    {idx > 0 && (
                      <ChevronRight className="h-3.5 w-3.5 text-[var(--cc-text-muted)]" />
                    )}
                    {crumb.onClick && !isLast ? (
                      <button
                        type="button"
                        onClick={crumb.onClick}
                        className="text-[var(--cc-text-muted)] hover:text-[var(--cc-text)] transition-colors"
                      >
                        {crumb.label}
                      </button>
                    ) : (
                      <span
                        className={
                          isLast
                            ? 'font-medium text-[var(--cc-text)]'
                            : 'text-[var(--cc-text-muted)]'
                        }
                      >
                        {crumb.label}
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          )}
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
};

