import {
  ArrowRight,
  Building2,
  ClipboardList,
  EyeOff,
  FileSearch,
  LifeBuoy,
  MessageSquare,
  Search,
  TriangleAlert,
  UserRound,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { PriorityBadge, StatusBadge, UrgentNotice } from '../components/Badges.jsx'
import { ActivityTimeline, StatusProgress } from '../components/Timeline.jsx'
import AttachmentList from '../components/AttachmentList.jsx'
import { DEPARTMENT_DIRECTORY } from '../data/campusKnowledge.js'
import { formatDateTime } from '../utils/format.js'
import { getLatestStudentUpdate, getRequestReferrals } from '../utils/requestHelpers.js'

export default function Tracking({ requests, focusId, onOpenRequest, onGetSupport, onNavigate }) {
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(focusId || requests[0]?.id || null)

  useEffect(() => {
    if (focusId) {
      setSelectedId(focusId)
      setSearch('')
    }
  }, [focusId])

  useEffect(() => {
    if (selectedId && requests.some((request) => request.id === selectedId)) return
    setSelectedId(requests[0]?.id || null)
  }, [requests, selectedId])

  const matches = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return requests
    return requests.filter((request) => {
      const deptNames = getRequestReferrals(request)
        .map((ref) => ref.department)
        .join(' ')
      return `${request.id} ${request.category} ${deptNames}`.toLowerCase().includes(term)
    })
  }, [requests, search])

  const selected = requests.find((request) => request.id === selectedId) || null
  const update = selected ? getLatestStudentUpdate(selected) : null
  const selectedReferrals = selected ? getRequestReferrals(selected) : []

  if (requests.length === 0) {
    return (
      <div className="page-shell">
        <header className="max-w-[640px]">
          <p className="label">Tracking</p>
          <h1 className="mt-2 text-[32px] leading-tight text-teal-950 sm:text-[38px]">
            Follow every step of a request
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            Your progress, department and every update appear here as soon as the support team
            records them.
          </p>
        </header>

        <div className="card mt-6 flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-mint text-teal-800">
            <FileSearch className="h-6 w-6" strokeWidth={1.6} />
          </span>
          <h2 className="mt-5 text-[24px] text-teal-950">Nothing to track yet</h2>
          <p className="mt-2 max-w-[400px] text-sm leading-relaxed text-muted">
            Submit a request first, then return here to follow its progress from submitted to
            resolved.
          </p>
          <button type="button" onClick={() => onGetSupport('')} className="btn-primary mt-6">
            Get Support
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="page-shell">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label">Tracking</p>
          <h1 className="mt-2 text-[32px] leading-tight text-teal-950 sm:text-[38px]">
            Follow your request
          </h1>
          <p className="mt-2 max-w-[540px] text-[15px] leading-relaxed text-muted">
            Search by request ID or pick a request. Status dates and messages come directly from
            the saved record.
          </p>
        </div>
        <button type="button" onClick={() => onNavigate('requests')} className="btn-outline">
          My Requests
          <ArrowRight className="h-4 w-4" />
        </button>
      </header>

      <div className="mt-6 grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="card h-fit p-4">
          <label htmlFor="track-search" className="label">
            Search by request ID
          </label>
          <div className="relative mt-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              id="track-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="CC-______"
              className="h-10 w-full rounded-full border border-line bg-white pl-10 pr-3 text-sm placeholder:text-muted/70 focus:border-teal-700/40 focus:outline-none focus:ring-2 focus:ring-teal-700/10"
            />
          </div>

          <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
            Your requests
          </p>

          {matches.length === 0 ? (
            <p className="mt-2 rounded-2xl border border-dashed border-line bg-white/50 px-3 py-4 text-xs text-muted">
              No request matches “{search}”.
            </p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {matches.map((request) => {
                const active = request.id === selectedId
                return (
                  <li key={request.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(request.id)}
                      aria-current={active ? 'true' : undefined}
                      className={`w-full rounded-2xl border px-3.5 py-3 text-left transition-colors ${active
                          ? 'border-teal-800 bg-teal-800 text-white'
                          : 'border-line/80 bg-white/70 text-ink hover:border-teal-800/30'
                        }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-[11px] font-semibold ${active ? 'text-white' : 'text-teal-900'
                            }`}
                        >
                          {request.id}
                        </span>
                        <span
                          className={`text-[10px] ${active ? 'text-white/70' : 'text-muted'}`}
                        >
                          {request.status}
                        </span>
                      </div>
                      <p
                        className={`mt-1 truncate text-[12px] ${active ? 'text-white/90' : 'text-muted'
                          }`}
                      >
                        {request.category}
                      </p>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </aside>

        {selected && (
          <section className="space-y-4">
            <div className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[13px] font-semibold tracking-wide text-teal-900">
                      {selected.id}
                    </span>
                    <StatusBadge status={selected.status} />
                    <PriorityBadge priority={selected.priority} />
                  </div>
                  <h2 className="mt-2 font-sans text-[20px] font-semibold tracking-[-0.01em] text-teal-950">
                    {selected.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenRequest(selected)}
                  className="btn-quiet shrink-0"
                >
                  Open full record
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {selected.priority === 'Urgent' && (
                <div className="mt-4">
                  <UrgentNotice compact />
                </div>
              )}

              <div className="mt-4">
                <StatusProgress request={selected} />
              </div>

              <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                <Info
                  label={selectedReferrals.length > 1 ? 'Departments involved' : 'Assigned department'}
                  value={selectedReferrals.map((ref) => ref.department).join(', ')}
                />
                <Info label="Submitted" value={formatDateTime(selected.createdAt)} />
                <Info label="Last updated" value={formatDateTime(selected.updatedAt)} />
              </div>

              <div className="mt-4 rounded-2xl border border-line bg-ivory/70 p-4">
                <p className="label">Department progress</p>
                <div className="mt-2.5 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-line/70 text-[10px] uppercase tracking-[0.12em] text-muted">
                        <th className="pb-2 pr-3 font-semibold">Department</th>
                        <th className="pb-2 pr-3 font-semibold">Contact / Team</th>
                        <th className="pb-2 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedReferrals.map((ref) => (
                        <tr key={ref.department} className="border-b border-line/50 last:border-b-0">
                          <td className="py-2.5 pr-3 font-semibold text-teal-950">
                            <span className="inline-flex items-center gap-1.5">
                              <Building2 className="h-3.5 w-3.5 text-teal-700" />
                              {ref.department}
                            </span>
                          </td>
                          <td className="py-2.5 pr-3 text-muted">
                            {ref.assignedStaff || ref.department}
                          </td>
                          <td className="py-2.5">
                            <span className="rounded-full bg-mint px-2.5 py-0.5 text-[11px] font-semibold text-teal-900">
                              {ref.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div
                className={`mt-4 rounded-2xl border p-4 ${update ? 'border-teal-800/15 bg-mint/60' : 'border-line bg-white/60'
                  }`}
              >
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-teal-900">
                  <MessageSquare className="h-3.5 w-3.5" />
                  Latest update from the team
                </p>
                {update ? (
                  <>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/85">{update.text}</p>
                    <p className="mt-1 text-[11px] text-muted">
                      {formatDateTime(update.at)} · {update.by}
                    </p>
                  </>
                ) : (
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                    No message from the support team yet. Status changes appear in the history
                    below.
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
              <div className="card p-5">
                <h3 className="text-[18px] text-teal-950">Request details</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-ink/85">
                  {selected.description}
                </p>
                {selected.answers.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {selected.answers.map((answer) => (
                      <li key={answer.question} className="text-[12px] text-muted">
                        <span className="text-ink/70">{answer.question}</span>{' '}
                        <span className="font-medium text-ink">{answer.answer}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
                  {selected.anonymousMode ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5 text-teal-800" />
                      Submitted anonymously as {selected.anonymousUsername || 'Anonymous'}
                    </>
                  ) : (
                    <>
                      <UserRound className="h-3.5 w-3.5" />
                      Submitted by {selected.ownerName}
                    </>
                  )}
                </p>
              </div>

              <div className="card p-5">
                <h3 className="text-[18px] text-teal-950">Attachments</h3>
                <div className="mt-2.5">
                  <AttachmentList requestId={selected.id} />
                </div>
              </div>
            </div>

            {selected.status !== 'Resolved' && (
              <div className="card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-[18px] text-teal-950">
                    <LifeBuoy className="h-4 w-4 text-teal-700" />
                    While you wait
                  </h3>
                  <button
                    type="button"
                    onClick={() => onNavigate('resources')}
                    className="text-xs font-semibold text-teal-800 underline-offset-4 hover:underline"
                  >
                    View all campus resources
                  </button>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  Your referrals are with the teams listed above. Updates appear here as staff
                  review your request. No fixed appointment date or guaranteed response time is set
                  automatically.
                </p>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {selectedReferrals.slice(0, 2).map((ref) => {
                    const dir = DEPARTMENT_DIRECTORY.find((item) => item.name === ref.department)
                    return (
                      <div
                        key={ref.department}
                        className="rounded-2xl border border-line/80 bg-ivory/70 p-3.5 text-xs"
                      >
                        <p className="font-semibold text-teal-950">{ref.department}</p>
                        <p className="mt-1 leading-relaxed text-muted">
                          {dir?.tips || dir?.role || 'Reviewing your referral.'}
                        </p>
                      </div>
                    )
                  })}
                </div>
                <p className="mt-3 flex items-start gap-2 rounded-xl border border-[#E9C0C0] bg-[#FCEFEF] px-3 py-2 text-xs text-[#8C3A3A]">
                  <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  If your situation becomes urgent or you are in immediate danger, contact campus
                  security or local emergency services right away.
                </p>
              </div>
            )}

            <div className="card p-5">
              <h3 className="flex items-center gap-2 text-[18px] text-teal-950">
                <ClipboardList className="h-4 w-4 text-teal-700" />
                Request history
              </h3>
              <div className="mt-3">
                <ActivityTimeline request={selected} />
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

function Info({ label, value }) {
  return (
    <div className="rounded-2xl border border-line bg-white/60 px-3.5 py-2.5">
      <p className="text-[10px] uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="mt-0.5 text-[13px] font-medium text-ink">{value}</p>
    </div>
  )
}
