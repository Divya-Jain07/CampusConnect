import React from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  title: string;
  tone?: 'success' | 'info';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[60] flex items-center gap-3 rounded-[var(--cc-radius-md)] border border-[var(--cc-border)] bg-[var(--cc-card-bg)] px-4 py-3 shadow-[var(--cc-shadow-md)]"
    >
      {toast.tone === 'info' ? (
        <Info className="h-4 w-4 shrink-0 text-[#547C9B]" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#367A59]" />
      )}
      <span className="text-xs font-medium text-[var(--cc-text)]">
        {toast.title}
      </span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 rounded p-0.5 text-[var(--cc-text-muted)] hover:text-[var(--cc-text)]"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

