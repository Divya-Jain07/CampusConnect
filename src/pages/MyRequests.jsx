import { ArrowRight, EyeOff, FileText, Filter, MessageSquare, Pencil, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PriorityBadge, StatusBadge } from '../components/Badges.jsx'
import { AttachmentCount } from '../components/AttachmentList.jsx'
import { formatDateTime } from '../utils/format.js'
import { getLatestStudentUpdate, getRequestReferrals } from '../utils/requestHelpers.js'
import { CATEGORY_OPTIONS, PRIORITIES, STATUSES } from '../utils/constants.js'

const ALL = 'All'

export default function MyRequests({ requests, query, onOpenRequest, onGetSupport }) {
  const [category, setCategory] = useState(ALL)
  const [priority, setPriority] = useState(ALL)
  const [status, setStatus] = useState(ALL)

  const filtersActive = category !== ALL || priority !== ALL || status !== ALL || Boolean(query.trim())

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return requests.filter((request) => {
      if (category !== ALL && request.category !== category) return false
      if (priority !== ALL && request.priority !== priority) return false
      if (status !== ALL && request.status !== status) return false
      if (!term) return true
      return `${request.id} ${request.title} ${request.category} ${request.department} ${request.description}`
        .toLowerCase()
        .includes(term)
    })
  }, [requests, category, priority, status, query])

  function clearFilters() {
    setCategory(ALL)
    setPriority(ALL)
    setStatus(ALL)
  }

  return (
    <div className="page-shell">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label">My Requests</p>
          <h1 className="mt-2 text-[32px] leading-tight text-teal-950 sm:text-[38px]">
            Every request in one place
          </h1>
          <p className="mt-2 max-w-[540px] text-[15px] leading-relaxed text-muted">
            Only requests linked to your account are shown. Open one to read the full record,
            attachments and messages from the support team.
          </p>
        </div>
        <button type="button" onClick={() => onGetSupport('')} className="btn-primary">
          New request
          <ArrowRight className="h-4 w-4" />
        </button>
      </header>

      <section className="card mt-6 p-4 sm:p-5" aria-label="Request filters">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
            <Filter className="h-3.5 w-3.5" />
            Filters
          </span>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter by category"
            className="h-9 rounded-full border border-line bg-white px-3 text-xs font-medium text-ink focus:border-teal-700/40 focus:outline-none"
          >
            <option value={ALL}>All categories</option>
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <select
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            aria-label="Filter by priority"
            className="h-9 rounded-full border border-line bg-white px-3 text-xs font-medium text-ink focus:border-teal-700/40 focus:outline-none"
          >
            <option value={ALL}>All priorities</option>
            {PRIORITIES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            aria-label="Filter by status"
            className="h-9 rounded-full border border-line bg-white px-3 text-xs font-medium text-ink focus:border-teal-700/40 focus:outline-none"
          >
            <option value={ALL}>All statuses</option>
            {STATUSES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          {filtersActive && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 rounded-full border border-line bg-ivory px-3 py-1.5 text-xs font-medium text-teal-900 hover:border-teal-800/40"
            >
              <X className="h-3 w-3" />
              Clear
            </button>
          )}

          <span className="ml-auto text-xs text-muted">
            {visible.length} of {requests.length} requests
          </span>
        </div>
      </section>

      <div className="mt-5">
        {requests.length === 0 ? (
          <EmptyState onGetSupport={onGetSupport} />
        ) : visible.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-[26px] border border-dashed border-line bg-white/50 px-6 py-14 text-center">
            <Search className="h-5 w-5 text-muted" />
            <p className="text-sm font-medium text-ink">No requests match this view.</p>
            <p className="max-w-[380px] text-sm text-muted">
              {query.trim()
                ? `Nothing found for “${query}”. Try another word or clear the search.`
                : 'Try a different category, priority or status.'}
            </p>
            <button type="button" onClick={clearFilters} className="btn-quiet mt-2">
              Clear filters
            </button>
          </div>
        ) : (
          <ul className="space-y-3">
            {visible.map((request) => {
              const latestUpdate = getLatestStudentUpdate(request)

              return (
                <li key={request.id}>
                  <article className="rounded-[24px] border border-line/80 bg-white/75 p-5 transition-all hover:border-teal-800/20 hover:shadow-card">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[12px] font-semibold tracking-wide text-teal-900">
                            {request.id}
                          </span>
                          <StatusBadge status={request.status} />
                          <PriorityBadge priority={request.priority} />
                          {request.anonymousMode && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-teal-800/10 px-2 py-0.5 text-[10px] font-semibold text-teal-900">
                              <EyeOff className="h-3 w-3" />
                              {request.anonymousUsername || 'Anonymous'}
                            </span>
                          )}
                          <AttachmentCount request={request} />
                        </div>
                        <h2 className="mt-2 font-sans text-[17px] font-semibold tracking-[-0.01em] text-teal-950">
                          {request.title}
                        </h2>
                        <p className="mt-1 line-clamp-2 max-w-[680px] text-[13.5px] leading-relaxed text-muted">
                          {request.description}
                        </p>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="text-[10px] uppercase tracking-[0.12em] text-muted">Submitted</p>
                        <p className="text-[13px] font-medium text-ink/80">
                          {formatDateTime(request.createdAt)}
                        </p>
                        <p className="mt-2 text-[10px] uppercase tracking-[0.12em] text-muted">
                          {getRequestReferrals(request).length > 1 ? 'Departments' : 'Department'}
                        </p>
                        <p className="text-[13px] font-medium text-teal-900">
                          {getRequestReferrals(request)
                            .map((ref) => ref.department)
                            .join(', ')}
                        </p>
                      </div>
                    </div>

                    {latestUpdate && (
                      <div className="mt-3 flex items-start gap-2 rounded-2xl border border-teal-800/15 bg-mint/50 px-3.5 py-2.5">
                        <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-teal-800">
                            Latest update
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-[13px] leading-relaxed text-ink/80">
                            {latestUpdate.text}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-3">
                      <span className="text-xs text-muted">
                        Category: <span className="font-medium text-ink/80">{request.category}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenRequest(request)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-teal-800/30 bg-white px-4 py-1.5 text-xs font-semibold text-teal-900 transition-colors hover:border-teal-800 hover:bg-teal-800 hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        View full details
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}

function EmptyState({ onGetSupport }) {
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-mint text-teal-800">
        <FileText className="h-6 w-6" strokeWidth={1.6} />
      </span>
      <h2 className="mt-5 text-[24px] text-teal-950">No requests yet</h2>
      <p className="mt-2 max-w-[420px] text-sm leading-relaxed text-muted">
        When you submit a support request, its ID, category, priority and status appear here.
        Start by telling us what is happening.
      </p>
      <button type="button" onClick={() => onGetSupport('')} className="btn-primary mt-6">
        Get Support
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  )
}
