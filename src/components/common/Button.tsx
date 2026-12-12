import React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--cc-primary)] text-white hover:bg-[var(--cc-primary-hover)] shadow-[var(--cc-shadow-xs)]',
  secondary:
    'bg-[var(--cc-accent-bg)] text-[var(--cc-primary)] hover:opacity-90',
  outline:
    'border border-[var(--cc-border)] bg-[var(--cc-card-bg)] text-[var(--cc-text)] hover:bg-[var(--cc-surface-subtle)]',
  ghost:
    'bg-transparent text-[var(--cc-text-muted)] hover:bg-[var(--cc-surface-subtle)] hover:text-[var(--cc-text)]',
  danger:
    'bg-[#BC5A50] text-white hover:bg-[#A64A41] shadow-[var(--cc-shadow-xs)]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-[var(--cc-radius-sm)] gap-1.5',
  md: 'h-9 px-4 text-xs rounded-[var(--cc-radius-md)] gap-2',
  lg: 'h-10 px-5 text-[13px] rounded-[var(--cc-radius-md)] gap-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`cc-theme-transition inline-flex items-center justify-center font-medium cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cc-primary)]/35 active:scale-[0.99] disabled:opacity-45 disabled:pointer-events-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
      ) : (
        leftIcon && <span className="shrink-0">{leftIcon}</span>
      )}
      {children}
      {!loading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
};

