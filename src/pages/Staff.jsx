import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock3,
  EyeOff,
  Inbox,
  Loader,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { PriorityBadge } from '../components/Badges.jsx'
import { formatDate } from '../utils/format.js'
import {
  getApprovedAttachmentsForDepartment,
  getDepartmentDisplayIdentity,
  getRequestReferrals,
  getStatusCounts,
} from '../utils/requestHelpers.js'
import { DEPARTMENTS, PRIORITIES, REFERRAL_STATUSES, STATUSES } from '../utils/constants.js'

const ALL = 'All'

export default function Staff({
  user,
  requests,
  department = ALL,
  onDepartmentChange,
  onStatusChange,
  onReferralStatusChange,
  onOpenRequest,
}) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(ALL)
  const [priority, setPriority] = useState(ALL)
  const [urgentOnly, setUrgentOnly] = useState(false)
  const [updatingId, setUpdatingId] = useState('')

  const departmentScopedRequests = useMemo(() => {
    if (department === ALL) return requests
    return requests.filter((request) =>
      getRequestReferrals(request).some((ref) => ref.department === department),
    )
  }, [requests, department])

  const counts = useMemo(() => {
    const summary = getStatusCounts(departmentScopedRequests)
    return {
      total: summary.total,
      pending: summary.pending,
      progress: summary.inProgress,
      resolved: summary.resolved,
      high: summary.high,
      urgent: summary.urgent,
    }
  }, [departmentScopedRequests])

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    return departmentScopedRequests.filter((request) => {
      if (urgentOnly && request.priority !== 'Urgent') return false
      if (status !== ALL && request.status !== status) return false
      if (priority !== ALL && request.priority !== priority) return false
      if (!term) return true
      const identity = getDepartmentDisplayIdentity(request)
      const deptNames = getRequestReferrals(request)
        .map((ref) => ref.department)
        .join(' ')
      return `${request.id} ${identity} ${request.description} ${request.category} ${deptNames}`
        .toLowerCase()
        .includes(term)
    })
  }, [departmentScopedRequests, status, priority, urgentOnly, search])

  const filtersActive =
    Boolean(search.trim()) || status !== ALL || priority !== ALL || department !== ALL || urgentOnly

  function clearFilters() {
    setSearch('')
    setStatus(ALL)
    setPriority(ALL)
    onDepartmentChange?.(ALL)
    setUrgentOnly(false)
  }

  async function changeStatus(request, next) {
    setUpdatingId(request.id)
    if (department !== ALL && request.referrals?.length > 0 && onReferralStatusChange) {
      await onReferralStatusChange(request.id, department, next)
    } else {
      await onStatusChange(request.id, next)
    }
    setUpdatingId('')
  }

  return (
    <div className="page-shell">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label">Staff workspace</p>
          <h1 className="mt-2 text-[32px] leading-tight text-teal-950 sm:text-[38px]">
            Request management
          </h1>
          <p className="mt-2 max-w-[600px] text-[15px] leading-relaxed text-muted">
            Review every student request, update its status, send a student-visible message and keep
            internal notes private. Signed in as {user.name}.
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-white/70 px-4 py-3 text-xs text-muted">
          <p className="font-semibold text-ink">
            {counts.urgent > 0
              ? `${counts.urgent} urgent case${counts.urgent === 1 ? '' : 's'}`
              : 'No urgent cases'}
          </p>
          <p>{counts.high} high priority</p>
        </div>
      </header>

      <section
        className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6"
        aria-label="Request statistics"
      >
        <StatCard label="Total" value={counts.total} icon={ClipboardList} tone="bg-sky" />
        <StatCard label="Pending" value={counts.pending} icon={Inbox} tone="bg-sand" />
        <StatCard label="In progress" value={counts.progress} icon={Loader} tone="bg-mint" />
        <StatCard label="Resolved" value={counts.resolved} icon={CheckCircle2} tone="bg-lilac" />
        <StatCard label="High priority" value={counts.high} icon={Clock3} tone="bg-sand" />
        <StatCard label="Urgent" value={counts.urgent} icon={ShieldAlert} tone="bg-[#FBEAEA]" alert />
      </section>

      {counts.urgent > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-[#E9C0C0] bg-[#FCEFEF] px-4 py-3">
          <ShieldAlert className="h-4 w-4 shrink-0 text-[#9B2C2C]" />
          <p className="min-w-[200px] flex-1 text-[13px] leading-relaxed text-[#8C3A3A]">
            {counts.urgent} request{counts.urgent === 1 ? ' is' : 's are'} marked Urgent. Review
            these first.
          </p>
          <button
            type="button"
            onClick={() => {
              clearFilters()
              setUrgentOnly(true)
            }}
            className="rounded-full border border-[#D9A6A6] bg-white px-3 py-1.5 text-xs font-semibold text-[#8C3A3A] hover:bg-[#F9E4E4]"
          >
            Show urgent only
          </button>
        </div>
      )}

      <section className="card mt-4 overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-line/80 px-4 py-3.5 sm:px-5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search request ID, student, concern or department..."
              aria-label="Search requests"
              className="h-10 w-full rounded-full border border-line bg-white pl-10 pr-4 text-sm placeholder:text-muted/70 focus:border-teal-700/40 focus:outline-none focus:ring-2 focus:ring-teal-700/10"
            />
          </div>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            aria-label="Filter by status"
            className="h-10 rounded-full border border-line bg-white px-3 text-xs font-medium text-ink focus:border-teal-700/40 focus:outline-none"
          >
            <option value={ALL}>All statuses</option>
            {STATUSES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <select
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            aria-label="Filter by priority"
            className="h-10 rounded-full border border-line bg-white px-3 text-xs font-medium text-ink focus:border-teal-700/40 focus:outline-none"
          >
            <option value={ALL}>All priorities</option>
            {PRIORITIES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5 rounded-full border border-teal-800/20 bg-mint/60 px-3 py-1.5">
            <Building2 className="h-3.5 w-3.5 text-teal-800" />
            <select
              value={department}
              onChange={(event) => onDepartmentChange?.(event.target.value)}
              aria-label="Acting department view"
              className="max-w-[200px] bg-transparent text-xs font-semibold text-teal-950 focus:outline-none"
            >
              <option value={ALL}>All departments (Coordinator)</option>
              {DEPARTMENTS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setUrgentOnly((value) => !value)}
            aria-pressed={urgentOnly}
            className={`h-10 rounded-full border px-3 text-xs font-semibold transition-colors ${
              urgentOnly
                ? 'border-[#9B2C2C] bg-[#9B2C2C] text-white'
                : 'border-line bg-white text-[#8C3A3A] hover:border-[#D9A6A6]'
            }`}
          >
            Urgent
          </button>

          {filtersActive && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex h-10 items-center gap-1 rounded-full border border-line bg-ivory px-3 text-xs font-medium text-teal-900 hover:border-teal-800/40"
            >
              <X className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>

        {requests.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sand text-[#8A6413]">
              <Inbox className="h-6 w-6" strokeWidth={1.6} />
            </span>
            <h2 className="mt-3 text-[24px] text-teal-950">No requests yet</h2>
            <p className="max-w-[380px] text-sm leading-relaxed text-muted">
              Requests submitted by students appear here immediately, with their full history and
              attachments.
            </p>
          </div>
        ) : visible.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-medium text-ink">No requests match these filters.</p>
            <button type="button" onClick={clearFilters} className="btn-quiet mt-3">
              Clear filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left">
              <thead>
                <tr className="text-[10px] uppercase tracking-[0.12em] text-muted">
                  <th className="px-4 py-3 font-semibold">Request</th>
                  <th className="px-4 py-3 font-semibold">Student</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Priority</th>
                  <th className="px-4 py-3 font-semibold">Department</th>
                  <th className="px-4 py-3 font-semibold">Updated</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {visible.map((request) => {
                  const identity = getDepartmentDisplayIdentity(request)
                  const referrals = getRequestReferrals(request)
                  const activeReferral =
                    department !== ALL
                      ? referrals.find((ref) => ref.department === department)
                      : null
                  const visibleDocs =
                    department !== ALL
                      ? getApprovedAttachmentsForDepartment(request, department)
                      : request.attachments || []
                  const isReferralMode = Boolean(activeReferral && request.referrals?.length > 0)
                  const currentStatus = isReferralMode ? activeReferral.status : request.status
                  const statusOptions = isReferralMode ? REFERRAL_STATUSES : STATUSES

                  return (
                    <tr
                      key={request.id}
                      onClick={() => onOpenRequest(request)}
                      className={`cursor-pointer border-t border-line/70 align-top transition-colors hover:bg-ivory/70 ${
                        request.priority === 'Urgent' ? 'bg-[#FDF4F4]' : ''
                      }`}
                    >
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <p className="font-mono text-[12px] font-semibold text-teal-900">
                          {request.id}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted">{request.title}</p>
                        {visibleDocs.length > 0 && (
                          <p className="mt-0.5 text-[10px] text-muted">
                            {visibleDocs.length} approved document
                            {visibleDocs.length === 1 ? '' : 's'}
                          </p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-[12px] text-ink/80">
                        <span className="inline-flex items-center gap-1.5">
                          {request.anonymousMode && (
                            <EyeOff
                              className="h-3.5 w-3.5 text-teal-800"
                              aria-label="Anonymous student"
                            />
                          )}
                          <span>{identity}</span>
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-[12px] text-ink/80">
                        {activeReferral
                          ? activeReferral.approvedInfo?.concerns?.join(', ') || request.category
                          : request.category}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <PriorityBadge priority={request.priority} />
                      </td>
                      <td className="px-4 py-3.5 text-[12px] text-ink/80">
                        {department !== ALL
                          ? department
                          : referrals.map((ref) => ref.department).join(', ')}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-[11px] text-muted">
                        {formatDate(request.updatedAt)}
                      </td>
                      <td
                        className="whitespace-nowrap px-4 py-3.5"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <select
                          value={currentStatus}
                          onChange={(event) => changeStatus(request, event.target.value)}
                          disabled={updatingId === request.id}
                          aria-label={`Status for ${request.id}`}
                          className="h-8 rounded-full border border-line bg-white px-2 text-[11px] font-medium text-ink focus:border-teal-700/40 focus:outline-none"
                        >
                          {statusOptions.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5">
                        <ArrowRight className="h-4 w-4 text-muted" />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="mt-3 px-1 text-xs text-muted">
        Showing {visible.length} of {requests.length} requests. Status changes and student updates
        appear in the student&apos;s Tracking page.
      </p>
    </div>
  )
}

function StatCard({ label, value, icon: Icon, tone, alert = false }) {
  return (
    <div
      className={`flex items-center gap-3 rounded-[20px] border px-4 py-3 ${
        alert && value > 0 ? 'border-[#E9C0C0] bg-[#FDF4F4]' : 'border-line/80 bg-white/70'
      }`}
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tone} text-teal-900`}
      >
        <Icon className="h-4 w-4" strokeWidth={1.8} />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[10px] uppercase tracking-[0.1em] text-muted">{label}</p>
        <p className="font-sans text-xl font-semibold leading-tight text-teal-950">{value}</p>
      </div>
    </div>
  )
}
