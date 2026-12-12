import React from 'react';

export type BadgeVariant =
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral'
  | 'terracotta';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  success: 'bg-[#E8F2EC] text-[#286346]',
  warning: 'bg-[#F9F1E4] text-[#9A6B2D]',
  danger: 'bg-[#F9ECEA] text-[#9D433A]',
  info: 'bg-[#EBF1F6] text-[#3F637F]',
  neutral: 'bg-[var(--cc-surface-subtle)] text-[var(--cc-text-muted)]',
  terracotta: 'bg-[#F4E7E1] text-[#9B5840]',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  children,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[var(--cc-radius-sm)] px-2 py-0.5 text-[11px] font-medium leading-tight ${BADGE_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
};

