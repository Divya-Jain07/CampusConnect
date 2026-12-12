import React from 'react';

interface FieldWrapperProps {
  label?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  htmlFor?: string;
  children: React.ReactNode;
}

export const FormField: React.FC<FieldWrapperProps> = ({
  label,
  required,
  error,
  hint,
  htmlFor,
  children,
}) => (
  <div className="space-y-1.5">
    {label && (
      <label
        htmlFor={htmlFor}
        className="block text-xs font-medium text-[var(--cc-text)]"
      >
        {label}
        {required && <span className="ml-0.5 text-[#BC5A50]">*</span>}
      </label>
    )}
    {children}
    {error ? (
      <p className="text-[11px] font-medium text-[#BC5A50]">{error}</p>
    ) : hint ? (
      <p className="text-[11px] text-[var(--cc-text-muted)]">{hint}</p>
    ) : null}
  </div>
);

const BASE_CONTROL_CLASS =
  'cc-theme-transition w-full rounded-[var(--cc-radius-md)] border border-[var(--cc-border)] bg-[var(--cc-card-bg)] px-3.5 py-2.5 text-sm text-[var(--cc-text)] placeholder-[var(--cc-text-muted)] focus:border-[var(--cc-primary)] focus:outline-none disabled:opacity-50';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  required,
  error,
  hint,
  id,
  className = '',
  ...rest
}) => (
  <FormField
    label={label}
    required={required}
    error={error}
    hint={hint}
    htmlFor={id}
  >
    <input
      id={id}
      required={required}
      className={`${BASE_CONTROL_CLASS} ${
        error ? 'border-[#BC5A50]' : ''
      } ${className}`}
      {...rest}
    />
  </FormField>
);

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  required,
  error,
  hint,
  id,
  className = '',
  ...rest
}) => (
  <FormField
    label={label}
    required={required}
    error={error}
    hint={hint}
    htmlFor={id}
  >
    <textarea
      id={id}
      required={required}
      className={`${BASE_CONTROL_CLASS} ${
        error ? 'border-[#BC5A50]' : ''
      } ${className}`}
      {...rest}
    />
  </FormField>
);

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  required,
  error,
  hint,
  id,
  className = '',
  children,
  ...rest
}) => (
  <FormField
    label={label}
    required={required}
    error={error}
    hint={hint}
    htmlFor={id}
  >
    <select
      id={id}
      required={required}
      className={`${BASE_CONTROL_CLASS} ${
        error ? 'border-[#BC5A50]' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </select>
  </FormField>
);

