import { Bell, ChevronDown, LogOut, Menu, Search, Settings, ShieldCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { timeAgo } from '../utils/format.js'

function searchCopy(view) {
  if (view === 'requests') return { placeholder: 'Search your requests...', label: 'Search your requests' }
  if (view === 'resources') return { placeholder: 'Search resources...', label: 'Search support resources' }
  if (view === 'assistant') return { placeholder: 'Search support...', label: 'Search support' }
  return { placeholder: 'Search the support directory...', label: 'Search the support directory' }
}

export default function TopBar({
  session,
  view,
  query,
  onQueryChange,
  onMenu,
  onNavigate,
  notifications,
  unreadCount,
  showBadge,
  onOpenRequest,
  onMarkSeen,
  onLogout,
}) {
  const [bellOpen, setBellOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const bellRef = useRef(null)
  const accountRef = useRef(null)

  const isStaff = session.role === 'staff'
  const showSearch = ['home', 'requests', 'resources'].includes(view)
  const copy = searchCopy(view)

  useEffect(() => {
    setBellOpen(false)
    setAccountOpen(false)
  }, [view])

  useEffect(() => {
    function handleClick(event) {
      if (bellRef.current && !bellRef.current.contains(event.target)) setBellOpen(false)
      if (accountRef.current && !accountRef.current.contains(event.target)) setAccountOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function toggleBell() {
    const next = !bellOpen
    setBellOpen(next)
    setAccountOpen(false)
    if (next) onMarkSeen()
  }

  return (
    <header className="sticky top-0 z-20 border-b border-line/70 bg-ivory/85 backdrop-blur-md">
      <div className="flex h-[76px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenu}
          className="rounded-full border border-line bg-white/70 p-2.5 text-teal-900 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {showSearch ? (
          <div className="relative w-full max-w-[520px]">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={copy.placeholder}
              aria-label={copy.label}
              className="h-11 w-full rounded-full border border-transparent bg-white/80 pl-11 pr-4 text-sm text-ink shadow-[0_1px_0_rgba(231,225,210,0.9)] placeholder:text-muted/80 focus:border-teal-700/30 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/10"
            />
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-muted">
            <ShieldCheck className="h-4 w-4 text-teal-700" />
            {view === 'assistant'
              ? 'Smart Support Assistant'
              : view === 'chatbot'
                ? 'Support chatbot'
                : view === 'tracking'
                  ? 'Request tracking'
                  : view === 'settings'
                    ? 'Account and privacy'
                    : isStaff
                      ? 'Request management'
                      : 'Campus Connect'}
          </div>
        )}

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
          <div className="relative" ref={bellRef}>
            <button
              type="button"
              onClick={toggleBell}
              className="relative rounded-full p-2.5 text-ink/80 transition-colors hover:bg-white/80 hover:text-teal-900"
              aria-label="Notifications"
              aria-expanded={bellOpen}
            >
              <Bell className="h-[18px] w-[18px]" strokeWidth={1.7} />
              {showBadge && unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#B4552F] px-1 text-[10px] font-semibold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {bellOpen && (
              <div className="absolute right-0 top-12 w-[min(340px,calc(100vw-2rem))] animate-fade-in rounded-3xl border border-line bg-white p-3 shadow-lift">
                <div className="flex items-center justify-between px-2 pb-2 pt-1">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                    Notifications
                  </p>
                  <button
                    type="button"
                    onClick={onMarkSeen}
                    className="text-[11px] font-medium text-teal-800 hover:text-teal-600"
                  >
                    Mark all read
                  </button>
                </div>

                {notifications.length === 0 ? (
                  <p className="px-2 pb-3 text-sm text-muted">
                    {isStaff
                      ? 'No requests yet. New requests appear here.'
                      : 'Updates on your requests appear here.'}
                  </p>
                ) : (
                  <ul className="max-h-[340px] space-y-1 overflow-y-auto">
                    {notifications.slice(0, 8).map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setBellOpen(false)
                            onOpenRequest(item.requestId)
                          }}
                          className="w-full rounded-2xl px-2.5 py-2.5 text-left transition-colors hover:bg-ivory"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-teal-950">{item.title}</p>
                            <span className="shrink-0 text-[10px] text-muted">{timeAgo(item.at)}</span>
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted">
                            {item.body}
                          </p>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="relative" ref={accountRef}>
            <button
              type="button"
              onClick={() => {
                setAccountOpen((open) => !open)
                setBellOpen(false)
              }}
              className="flex items-center gap-2 rounded-full border border-line bg-white/70 py-1.5 pl-1.5 pr-2.5 text-left transition-colors hover:bg-white sm:pr-3"
              aria-expanded={accountOpen}
              aria-label="Account menu"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-800 text-[10px] font-semibold text-white">
                {session.initials}
              </span>
              <span className="hidden max-w-[150px] sm:block">
                <span className="block truncate text-xs font-semibold text-ink">{session.name}</span>
                <span className="block text-[10px] uppercase tracking-[0.1em] text-muted">
                  {isStaff ? 'Staff account' : 'Student account'}
                </span>
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-muted" />
            </button>

            {accountOpen && (
              <div className="absolute right-0 top-12 w-[250px] animate-fade-in rounded-3xl border border-line bg-white p-2 shadow-lift">
                <div className="px-3 py-2">
                  <p className="text-sm font-semibold text-teal-950">{session.name}</p>
                  <p className="text-xs text-muted">{session.subtitle}</p>
                  <p className="mt-1 font-mono text-[10px] text-muted">{session.id}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false)
                    onNavigate('settings')
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink/80 transition-colors hover:bg-ivory hover:text-teal-900"
                >
                  <Settings className="h-4 w-4" />
                  Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false)
                    onLogout()
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink/80 transition-colors hover:bg-ivory hover:text-teal-900"
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
