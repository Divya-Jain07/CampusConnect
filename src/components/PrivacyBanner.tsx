import React from 'react';
import { EyeOff } from 'lucide-react';

interface PrivacyBannerProps {
  onTurnOff: () => void;
}

export const PrivacyBanner: React.FC<PrivacyBannerProps> = ({ onTurnOff }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="cc-theme-transition border-b border-[#B8C9BE] bg-[#D5E6DC] px-4 py-2 sm:px-8"
    >
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-[#0F2E24] min-w-0">
          <EyeOff className="h-3.5 w-3.5 shrink-0 text-[#0D4D4A]" />
          <span className="truncate">
            Anonymous Mode is ON — Your personal information is hidden for privacy.
          </span>
        </div>

        <button
          type="button"
          onClick={onTurnOff}
          className="shrink-0 rounded-lg border border-[#0D4D4A]/25 bg-white/75 px-3 py-1 text-[11px] font-semibold text-[#0F2E24] hover:bg-white transition-colors"
        >
          Turn Off
        </button>
      </div>
    </div>
  );
};
