import { ArrowLeft, Bell, Check, ChevronDown, EyeOff, LogOut, Menu, Search, Settings, ShieldCheck, TriangleAlert } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { validateAnonymousUsername } from '../services/accounts.js'
import { isAnonymousUsernameTaken } from '../services/store.js'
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
  anonymousMode = false,
  anonymousUsername = '',
  onUpdateAnonymous,
  onOpenRequest,
  onMarkSeen,
  onLogout,
}) {
  const [bellOpen, setBellOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [anonOpen, setAnonOpen] = useState(false)
  const [draftUsername, setDraftUsername] = useState(anonymousUsername)
  const [anonError, setAnonError] = useState('')
  const [anonSaved, setAnonSaved] = useState('')
  const [confirmDisable, setConfirmDisable] = useState(false)
  const bellRef = useRef(null)
  const accountRef = useRef(null)
  const anonRef = useRef(null)

  const isStaff = session.role === 'staff'
  const isAssistant = view === 'assistant' && !isStaff
  const showSearch = ['home', 'requests', 'resources'].includes(view)
  const copy = searchCopy(view)

  useEffect(() => {
    setBellOpen(false)
    setAccountOpen(false)
    setAnonOpen(false)
    setConfirmDisable(false)
  }, [view])

  useEffect(() => {
    setDraftUsername(anonymousUsername || '')
  }, [anonymousUsername])

  useEffect(() => {
    function handleClick(event) {
      if (bellRef.current && !bellRef.current.contains(event.target)) setBellOpen(false)
      if (accountRef.current && !accountRef.current.contains(event.target)) setAccountOpen(false)
      if (anonRef.current && !anonRef.current.contains(event.target)) {
        setAnonOpen(false)
        setConfirmDisable(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function toggleBell() {
    const next = !bellOpen
    setBellOpen(next)
    setAccountOpen(false)
    setAnonOpen(false)
    if (next) onMarkSeen()
  }

  async function saveAnonymousSettings(enableMode, candidateUsername) {
    setAnonError('')
    setAnonSaved('')
    if (enableMode) {
      const check = validateAnonymousUsername(candidateUsername, session)
      if (!check.ok) {
        setAnonError(check.error)
        return false
      }
      const taken = await isAnonymousUsernameTaken(check.value, session.id)
      if (taken) {
        setAnonError('That username is already in use in this browser. Try another one.')
        return false
      }
      onUpdateAnonymous?.({ anonymousMode: true, anonymousUsername: check.value })
      setAnonSaved(`Active as ${check.value}`)
      setConfirmDisable(false)
      return true
    }
    onUpdateAnonymous?.({ anonymousMode: false })
    setConfirmDisable(false)
    setAnonSaved('Anonymous mode turned off.')
    return true
  }

  function handleToggleAnonymous() {
    setAnonError('')
    setAnonSaved('')
    if (anonymousMode) {
      setConfirmDisable(true)
      return
    }
    if (draftUsername.trim()) {
      saveAnonymousSettings(true, draftUsername)
    } else {
      onUpdateAnonymous?.({ anonymousMode: true })
    }
  }

  return (
    <header className="sticky top-0 z-20 border-b border-line/70 bg-ivory/85 backdrop-blur-md">
      <div className="flex h-[76px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        {isAssistant ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/80 px-3 py-1.5 text-xs font-medium text-teal-900 transition-colors hover:border-teal-800/35 hover:bg-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Exit
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onMenu}
            className="rounded-full border border-line bg-white/70 p-2.5 text-teal-900 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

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
        ) : !isAssistant ? (
          <div className="flex items-center gap-2 text-sm text-muted">
            <ShieldCheck className="h-4 w-4 text-teal-700" />
            {view === 'chatbot'
              ? 'Support chatbot'
              : view === 'tracking'
                ? 'Request tracking'
                : view === 'settings'
                  ? 'Account and privacy'
                  : isStaff
                    ? 'Request management'
                    : 'Campus Connect'}
          </div>
        ) : null}

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
          {!isStaff && (
            <div className="relative" ref={anonRef}>
              <button
                type="button"
                onClick={() => {
                  setAnonOpen((open) => !open)
                  setBellOpen(false)
                  setAccountOpen(false)
                  setConfirmDisable(false)
                  setAnonError('')
                  setAnonSaved('')
                }}
                aria-expanded={anonOpen}
                aria-label="Anonymous Support Mode"
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  anonymousMode
                    ? 'border-teal-800 bg-teal-800 text-white'
                    : 'border-line bg-white/80 text-teal-900 hover:border-teal-800/35 hover:bg-white'
                }`}
              >
                <EyeOff className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Anonymous Support Mode</span>
                <span className="sm:hidden">Anonymous</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    anonymousMode ? 'bg-white/20 text-white' : 'bg-ivory text-muted'
                  }`}
                >
                  {anonymousMode ? (anonymousUsername || 'On') : 'Off'}
                </span>
              </button>

              {anonOpen && (
                <div className="absolute right-0 top-12 w-[min(360px,calc(100vw-2rem))] animate-fade-in rounded-3xl border border-line bg-white p-4 shadow-lift">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-teal-950">Anonymous Support Mode</p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                        Departments will see your chosen username instead of your real identity.
                        CampusConnect will retain a private account connection so you can securely
                        track your request.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={anonymousMode}
                      onClick={handleToggleAnonymous}
                      className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                        anonymousMode ? 'bg-teal-800' : 'bg-line'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          anonymousMode ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  {confirmDisable && (
                    <div className="mt-3 rounded-2xl border border-gold/50 bg-sand/40 p-3 text-xs text-ink">
                      <p className="flex items-start gap-1.5 font-medium text-[#7A560C]">
                        <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        Turn off Anonymous Support Mode?
                      </p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                        Your real identity will be visible to authorised receiving staff on new
                        requests you submit.
                      </p>
                      <div className="mt-2.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => saveAnonymousSettings(false, '')}
                          className="rounded-full bg-teal-800 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-teal-700"
                        >
                          Confirm turn off
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDisable(false)}
                          className="rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-medium text-ink"
                        >
                          Keep anonymous
                        </button>
                      </div>
                    </div>
                  )}

                  {anonymousMode && !confirmDisable && (
                    <form
                      onSubmit={(event) => {
                        event.preventDefault()
                        saveAnonymousSettings(true, draftUsername)
                      }}
                      className="mt-3 border-t border-line/80 pt-3"
                    >
                      <label htmlFor="topbar-anon-username" className="label block">
                        Chosen username
                      </label>
                      <div className="mt-1.5 flex gap-2">
                        <input
                          id="topbar-anon-username"
                          value={draftUsername}
                          onChange={(event) => {
                            setDraftUsername(event.target.value)
                            setAnonError('')
                            setAnonSaved('')
                          }}
                          placeholder="e.g. bluebird27"
                          className="h-9 flex-1 rounded-full border border-line bg-ivory/60 px-3 text-xs text-ink focus:border-teal-700/40 focus:bg-white focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="inline-flex h-9 items-center gap-1 rounded-full bg-teal-800 px-3.5 text-xs font-semibold text-white hover:bg-teal-700"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Save
                        </button>
                      </div>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                        Do not use your real name, email, phone number, or student ID.
                      </p>
                      {anonError && (
                        <p className="mt-2 text-[11px] font-medium text-[#8C3A3A]" role="alert">
                          {anonError}
                        </p>
                      )}
                      {anonSaved && !anonError && (
                        <p className="mt-2 text-[11px] font-medium text-teal-800">{anonSaved}</p>
                      )}
                    </form>
                  )}
                </div>
              )}
            </div>
          )}

          {!isAssistant && (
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
          )}

          {!isAssistant && (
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
          )}
        </div>
      </div>
    </header>
  )
}
