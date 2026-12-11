import { ArrowRight, GraduationCap, Loader2, Lock, ShieldCheck, UserRound } from 'lucide-react'
import { useState } from 'react'
import campusImage from '../assets/campus.jpg'
import { ACCOUNTS } from '../services/accounts.js'

const ROLES = [
  { id: 'student', label: 'Student' },
  { id: 'staff', label: 'Staff' },
]

export default function Login({ onLogin }) {
  const [role, setRole] = useState('student')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const accountHint = ACCOUNTS.find((account) => account.role === role)

  function useAccount() {
    if (!accountHint) return
    setUsername(accountHint.username)
    setPassword(accountHint.password)
    setError('')
  }

  async function submit(event) {
    event.preventDefault()
    if (!username.trim() || !password) {
      setError('Enter your username and password.')
      return
    }
    setBusy(true)
    setError('')
    const outcome = await onLogin(username, password, role)
    setBusy(false)
    if (!outcome.ok) setError(outcome.error)
  }

  return (
    <div className="min-h-screen bg-ivory">
      <div className="mx-auto grid min-h-screen w-full max-w-[1280px] items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:px-10">
        <section className="relative hidden lg:block">
          <div
            className="pointer-events-none absolute -left-10 -top-10 h-64 w-64 rounded-full bg-mint/80"
            aria-hidden="true"
          />
          <div className="relative">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-800 text-ivory shadow-soft">
                <GraduationCap className="h-6 w-6" strokeWidth={1.6} />
              </span>
              <span className="font-serif text-[24px] leading-[1.05] text-teal-950">
                Campus
                <br />
                Connect
              </span>
            </div>

            <p className="mt-10 text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-800">
              Student support portal
            </p>
            <h1 className="mt-3 font-serif text-[52px] leading-[1.02] text-teal-950">
              One campus.
              <br />
              Every support.{' '}
              <span className="italic text-teal-700">Connected.</span>
            </h1>
            <p className="mt-5 max-w-[440px] text-[15px] leading-relaxed text-muted">
              Describe your concern, get routed to the right department and follow every update
              in one place.
            </p>

            <div className="hero-image-mask relative mt-9 overflow-hidden shadow-soft">
              <img
                src={campusImage}
                alt="Campus buildings and lawn"
                className="h-[280px] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-teal-950/20 via-transparent to-transparent" />
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[460px]">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-800 text-ivory">
              <GraduationCap className="h-6 w-6" strokeWidth={1.6} />
            </span>
            <span className="font-serif text-[22px] leading-[1.05] text-teal-950">
              Campus Connect
            </span>
          </div>

          <div className="card overflow-hidden">
            <div className="border-b border-line/80 px-6 pb-5 pt-7 sm:px-8">
              <h2 className="text-[30px] leading-tight text-teal-950">Sign in</h2>
              <p className="mt-1.5 text-sm text-muted">
                Choose your account type, then continue to your workspace.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-full border border-line bg-white/70 p-1">
                {ROLES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setRole(item.id)
                      setError('')
                    }}
                    className={`flex items-center justify-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition-colors ${
                      role === item.id ? 'bg-teal-800 text-white' : 'text-muted hover:text-teal-900'
                    }`}
                  >
                    {item.id === 'student' ? (
                      <UserRound className="h-4 w-4" />
                    ) : (
                      <ShieldCheck className="h-4 w-4" />
                    )}
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={submit} className="space-y-4 px-6 py-6 sm:px-8">
              <div>
                <label htmlFor="username" className="label">
                  Username
                </label>
                <input
                  id="username"
                  value={username}
                  onChange={(event) => {
                    setUsername(event.target.value)
                    setError('')
                  }}
                  autoComplete="username"
                  placeholder={role === 'student' ? 'shanmukeswara' : 'support'}
                  className="field mt-1.5"
                />
              </div>

              <div>
                <label htmlFor="password" className="label">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      setError('')
                    }}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="field pl-11"
                  />
                </div>
              </div>

              {error && (
                <p
                  className="rounded-xl border border-[#E9C0C0] bg-[#FCEFEF] px-3 py-2 text-xs text-[#8C3A3A]"
                  role="alert"
                >
                  {error}
                </p>
              )}

              <button type="submit" disabled={busy} className="btn-primary w-full">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Sign in as {role === 'student' ? 'student' : 'staff'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="border-t border-line/80 bg-white/60 px-6 py-5 sm:px-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                Local accounts
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                Both accounts are stored in this browser. Use the details below to sign in.
              </p>
              <div className="mt-3 rounded-2xl border border-line bg-ivory px-3.5 py-3">
                <p className="text-xs text-ink/80">
                  <span className="font-semibold">Username:</span> {accountHint?.username}
                </p>
                <p className="mt-1 text-xs text-ink/80">
                  <span className="font-semibold">Password:</span> {accountHint?.password}
                </p>
                <button
                  type="button"
                  onClick={useAccount}
                  className="mt-2.5 text-xs font-semibold text-teal-800 underline-offset-4 hover:text-teal-600 hover:underline"
                >
                  Fill these details
                </button>
              </div>
            </div>
          </div>

          <p className="mt-4 px-1 text-center text-[11px] leading-relaxed text-muted">
            Accounts, requests and documents are stored on this device only and are not sent to a
            server.
          </p>
        </section>
      </div>
    </div>
  )
}
