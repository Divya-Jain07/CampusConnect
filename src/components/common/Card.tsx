import React from 'react';

export type CardVariant = 'default' | 'compact' | 'interactive' | 'highlighted';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  children: React.ReactNode;
}

const CARD_CLASSES: Record<CardVariant, string> = {
  default:
    'border border-[var(--cc-border)] bg-[var(--cc-card-bg)] p-5 shadow-[var(--cc-shadow-xs)]',
  compact:
    'border border-[var(--cc-border)] bg-[var(--cc-card-bg)] p-4 shadow-[var(--cc-shadow-xs)]',
  interactive:
    'border border-[var(--cc-border)] bg-[var(--cc-card-bg)] p-5 shadow-[var(--cc-shadow-xs)] hover:border-[#C5C7BE] hover:shadow-[var(--cc-shadow-sm)] cursor-pointer',
  highlighted:
    'border border-[var(--cc-primary)]/25 bg-[var(--cc-accent-bg)]/55 p-5',
};

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  className = '',
  children,
  ...rest
}) => {
  return (
    <div
      className={`cc-theme-transition rounded-[var(--cc-radius-lg)] ${CARD_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};

