import {
  Bot,
  FileSearch,
  FileText,
  GraduationCap,
  Home,
  LayoutDashboard,
  LifeBuoy,
  Library,
  LogOut,
  Settings,
  X,
} from 'lucide-react'

const STUDENT_NAV = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'requests', label: 'My Requests', icon: FileText },
  { id: 'tracking', label: 'Tracking', icon: FileSearch },
  { id: 'chatbot', label: 'Chatbot', icon: Bot },
  { id: 'resources', label: 'Resources', icon: Library },
  { id: 'settings', label: 'Settings', icon: Settings },
]

const STAFF_NAV = [
  { id: 'staff', label: 'Requests', icon: LayoutDashboard },
  { id: 'chatbot', label: 'Chatbot', icon: Bot },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({
  session,
  view,
  onNavigate,
  onGetSupport,
  onLogout,
  open,
  onClose,
  collapsed = false,
}) {
  const isStaff = session.role === 'staff'
  const items = isStaff ? STAFF_NAV : STUDENT_NAV

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-teal-950/35 backdrop-blur-[2px] transition-opacity ${
          collapsed ? '' : 'lg:hidden'
        } ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col border-r border-line/90 bg-shell transition-transform duration-300 ${
          collapsed ? '' : 'lg:translate-x-0'
        } ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-start justify-between px-6 pt-7">
          <button
            type="button"
            onClick={() => onNavigate(isStaff ? 'staff' : 'home')}
            className="flex items-center gap-3 text-left"
            aria-label="Campus Connect home"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-800 text-ivory shadow-soft">
              <GraduationCap className="h-6 w-6" strokeWidth={1.6} />
            </span>
            <span className="font-serif text-[22px] leading-[1.05] text-teal-950">
              Campus
              <br />
              Connect
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className={`rounded-full p-2 text-muted hover:bg-white ${collapsed ? '' : 'lg:hidden'}`}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-7 px-4">
          {isStaff ? (
            <div className="rounded-2xl border border-teal-800/15 bg-mint/60 px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-teal-800">
                Staff workspace
              </p>
              <p className="mt-1 text-[13px] leading-snug text-ink/75">
                Review requests, add updates and keep notes private.
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onGetSupport('')}
              className="btn-primary w-full justify-center"
            >
              <LifeBuoy className="h-4 w-4" />
              Get Support
            </button>
          )}
        </div>

        <nav className="mt-6 flex flex-col gap-1.5 px-4" aria-label="Main">
          {items.map((item) => {
            const Icon = item.icon
            const active = view === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`nav-item whitespace-nowrap ${active ? 'nav-item-active' : ''}`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.7} />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="relative mt-auto px-4 pb-6 pt-10">
          <div
            className="pointer-events-none absolute -bottom-16 -left-20 h-56 w-56 rounded-full bg-mint/70 blur-[2px]"
            aria-hidden="true"
          />
          <div className="relative rounded-2xl border border-line/80 bg-white/70 p-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-800 text-xs font-semibold tracking-wide text-white">
                {session.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{session.name}</p>
                <p className="truncate text-xs text-muted">{session.subtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="mt-3 flex w-full items-center gap-2 rounded-xl border border-line bg-ivory px-3 py-2 text-xs font-medium text-teal-900 transition-colors hover:border-teal-800/30 hover:bg-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log out
            </button>
          </div>
          <p className="relative mt-4 px-1 text-[11px] leading-relaxed text-muted">
            {isStaff ? 'Student records are stored in this browser.' : 'Your requests are private to your account.'}
          </p>
        </div>
      </aside>
    </>
  )
}
