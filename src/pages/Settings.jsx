import {
  BellRing,
  Database,
  Lock,
  LogOut,
  MessageSquare,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react'
import { useState } from 'react'
import { formatDate } from '../utils/format.js'

function Toggle({ checked, onChange, label, description }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-line/70 bg-white/60 px-4 py-3">
      <div className="min-w-0">
        <p className="text-[13.5px] font-medium text-ink">{label}</p>
        <p className="mt-0.5 text-[12px] leading-relaxed text-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-teal-800' : 'bg-line'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-[22px]' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  )
}

export default function Settings({ user, preferences, onPreferenceChange, onClearData, onLogout }) {
  const [confirming, setConfirming] = useState(false)
  const [clearing, setClearing] = useState(false)

  const isStaff = user.role === 'staff'

  async function clearData() {
    setClearing(true)
    await onClearData()
  }

  return (
    <div className="page-shell">
      <header className="max-w-[620px]">
        <p className="label">Settings</p>
        <h1 className="mt-2 text-[32px] leading-tight text-teal-950 sm:text-[38px]">
          Account and preferences
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          Manage your profile, notification choices and local data. Nothing leaves this browser.
        </p>
      </header>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1fr_0.85fr]">
        <section className="card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-[22px] text-teal-950">
            <UserRound className="h-5 w-5 text-teal-700" />
            Profile
          </h2>

          <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl border border-line/70 bg-white/60 p-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-800 text-sm font-semibold text-white">
              {user.initials}
            </span>
            <div className="min-w-0">
              <p className="text-[16px] font-semibold text-teal-950">{user.name}</p>
              <p className="text-[13px] text-muted">{user.subtitle}</p>
              <p className="mt-1 font-mono text-[11px] text-muted">{user.id}</p>
            </div>
          </div>

          <dl className="mt-3 grid gap-2.5 sm:grid-cols-2">
            <div className="rounded-2xl border border-line/70 bg-white/60 px-4 py-2.5">
              <dt className="label">Display name</dt>
              <dd className="mt-0.5 text-[13.5px] font-medium text-ink">{user.name}</dd>
            </div>
            <div className="rounded-2xl border border-line/70 bg-white/60 px-4 py-2.5">
              <dt className="label">Account type</dt>
              <dd className="mt-0.5 text-[13.5px] font-medium capitalize text-ink">{user.role}</dd>
            </div>
            <div className="rounded-2xl border border-line/70 bg-white/60 px-4 py-2.5">
              <dt className="label">Username</dt>
              <dd className="mt-0.5 text-[13.5px] font-medium text-ink">{user.username}</dd>
            </div>
            <div className="rounded-2xl border border-line/70 bg-white/60 px-4 py-2.5">
              <dt className="label">Signed in since</dt>
              <dd className="mt-0.5 text-[13.5px] font-medium text-ink">{formatDate(user.since)}</dd>
            </div>
          </dl>

          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            Campus Connect only asks for the name and account type that the local account already
            holds. No additional personal information is collected.
          </p>

          <div className="mt-6 border-t border-line/80 pt-5">
            <h2 className="flex items-center gap-2 text-[22px] text-teal-950">
              <BellRing className="h-5 w-5 text-teal-700" />
              Notifications
            </h2>
            <div className="mt-3 space-y-2">
              <Toggle
                checked={preferences.statusUpdates}
                onChange={(value) => onPreferenceChange({ statusUpdates: value })}
                label="Status changes"
                description="Show an alert when a request moves to a new status."
              />
              <Toggle
                checked={preferences.staffUpdates}
                onChange={(value) => onPreferenceChange({ staffUpdates: value })}
                label="Messages from the support team"
                description="Show an alert when the team writes a student-visible update."
              />
              <Toggle
                checked={preferences.showBadge}
                onChange={(value) => onPreferenceChange({ showBadge: value })}
                label="Notification badge"
                description="Show the unread count on the notification bell."
              />
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">
              These preferences filter the notification list built from real request events. No
              email or SMS is sent.
            </p>
          </div>

          <div className="mt-6 border-t border-line/80 pt-5">
            <h2 className="flex items-center gap-2 text-[22px] text-teal-950">
              <LogOut className="h-5 w-5 text-teal-700" />
              Session
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">
              Logging out returns to the sign-in screen. Saved requests stay in this browser so you
              can sign in again later.
            </p>
            <button type="button" onClick={onLogout} className="btn-outline mt-3">
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </div>
        </section>

        <section className="space-y-5">
          <div className="card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-[22px] text-teal-950">
              <ShieldCheck className="h-5 w-5 text-teal-700" />
              Privacy and data
            </h2>
            <ul className="mt-3 space-y-2.5 text-[13px] leading-relaxed text-muted">
              <li className="flex gap-2.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <span>
                  Requests are linked to your account. Other students cannot open your records,
                  attachments or messages.
                </span>
              </li>
              <li className="flex gap-2.5">
                <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <span>
                  Internal staff notes are hidden from every student page, including details and
                  tracking.
                </span>
              </li>
              <li className="flex gap-2.5">
                <Database className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <span>
                  Requests and documents are stored in this browser (IndexedDB). The session and
                  small preferences use LocalStorage.
                </span>
              </li>
              <li className="flex gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <span>
                  Browser storage is not encrypted and this local sign-in is not
                  production-grade authentication. Use a private device for sensitive information.
                </span>
              </li>
              <li className="flex gap-2.5">
                <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <span>
                  Your descriptions are not written to the browser console or sent to another
                  service.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-[26px] border border-[#E9C0C0] bg-[#FCEFEF] p-5">
            <h2 className="flex items-center gap-2 text-[20px] text-[#7F2626]">
              <Trash2 className="h-4 w-4" />
              Clear local data
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-[#8C3A3A]">
              This deletes {isStaff ? 'all requests and attachments' : 'your requests, attachments'}
              , notification settings and your session from this browser. It cannot be undone.
            </p>

            {!confirming ? (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="btn mt-3 h-10 border border-[#D9A6A6] bg-white px-4 text-[#8C3A3A] hover:bg-[#F9E4E4]"
              >
                <Trash2 className="h-4 w-4" />
                Clear data
              </button>
            ) : (
              <div className="mt-3 rounded-2xl border border-[#D9A6A6] bg-white/70 p-3.5">
                <p className="text-[13px] font-semibold text-[#7F2626]">
                  Delete all local Campus Connect data?
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-[#8C3A3A]">
                  You will be signed out and returned to the sign-in screen.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={clearData}
                    disabled={clearing}
                    className="btn h-9 bg-[#9B2C2C] px-4 text-xs font-semibold text-white hover:bg-[#842323] disabled:opacity-60"
                  >
                    {clearing ? 'Clearing…' : 'Yes, delete everything'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirming(false)}
                    disabled={clearing}
                    className="btn h-9 border border-line bg-white px-4 text-xs font-semibold text-ink"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
