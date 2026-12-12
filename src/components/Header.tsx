import React, { useState } from 'react';
import { Bell, Menu, Search, Sparkles } from 'lucide-react';
import type { NavId } from '../types/navigation';
import { NAV_ITEMS } from './Sidebar';

interface HeaderProps {
  activeNav: NavId;
  onOpenMobileMenu: () => void;
  onNavigate: (id: NavId) => void;
}

const PAGE_SUBTITLES: Record<NavId, string> = {
  dashboard: 'Overview of student requests, pending cases, and priority alerts',
  'ai-assistant': 'Describe your concern for instant policy guidance and routing',
  'submit-request': 'Submit a support ticket via text, voice note, or document',
  'my-complaints': 'Track submitted requests with real-time department updates',
  'smart-triage': 'AI categorization, urgency detection, and automated routing',
  'department-portal': 'Manage assigned student cases and issue resolutions',
  'anonymous-reporting': 'Zero-metadata confidential reporting channel',
  'knowledge-hub': 'AI-powered search across policies, scholarships, and FAQs',
  analytics: 'Complaint trends, SLA performance, and institutional insights',
};

export const Header: React.FC<HeaderProps> = ({
  activeNav,
  onOpenMobileMenu,
  onNavigate,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const currentItem = NAV_ITEMS.find((item) => item.id === activeNav);

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-[#E5E7EB] bg-white/95 px-4 sm:px-6 backdrop-blur-xs">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex items-center justify-center rounded-lg border border-[#E5E7EB] p-2 text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827] lg:hidden transition-colors"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-[16px] font-semibold tracking-tight text-[#111827]">
            {currentItem?.label}
          </h1>
          <p className="hidden sm:block truncate text-xs text-[#6B7280]">
            {PAGE_SUBTITLES[activeNav]}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => onNavigate('knowledge-hub')}
          className="hidden md:flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F8F9F8] px-3 py-1.5 text-xs text-[#6B7280] hover:border-[#D1D5DB] hover:text-[#111827] transition-colors"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Search policies, cases...</span>
          <kbd className="ml-2 rounded border border-[#E5E7EB] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#6B7280]">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('ai-assistant')}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#0E4D47]/20 bg-[#ECF5F3] px-3 py-1.5 text-xs font-medium text-[#0E4D47] hover:bg-[#DFEFEC] transition-colors"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Ask AI</span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotifications((prev) => !prev)}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827] transition-colors"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#B45309]" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[#E5E7EB] bg-white p-3 shadow-lg">
              <div className="flex items-center justify-between pb-2 border-b border-[#F1F3F2]">
                <span className="text-xs font-semibold text-[#111827]">
                  Recent Updates
                </span>
                <span className="text-[11px] font-medium text-[#0E4D47]">
                  2 unread
                </span>
              </div>
              <div className="mt-2 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifications(false);
                    onNavigate('my-complaints');
                  }}
                  className="w-full rounded-lg p-2 text-left hover:bg-[#F8F9F8] transition-colors"
                >
                  <p className="text-xs font-medium text-[#111827]">
                    REQ-2048 • Financial Aid Office replied
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6B7280]">
                    Late-fee hold placed while bursar posts credit.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifications(false);
                    onNavigate('my-complaints');
                  }}
                  className="w-full rounded-lg p-2 text-left hover:bg-[#F8F9F8] transition-colors"
                >
                  <p className="text-xs font-medium text-[#111827]">
                    REQ-2045 • Action needed
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6B7280]">
                    Confirm alternate AI402 Lab slot on Nov 19.
                  </p>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
