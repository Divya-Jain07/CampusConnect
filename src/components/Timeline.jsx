import {
  Check,
  FilePlus2,
  Lock,
  MessageSquare,
  Paperclip,
  Sparkles,
} from 'lucide-react'
import { STATUSES, STATUS_HINTS } from '../utils/constants.js'
import { formatDateTime } from '../utils/format.js'

function statusTimes(request) {
  const times = {}
  ;(request.history || []).forEach((entry) => {
    if (entry.type === 'status' && !times[entry.status]) times[entry.status] = entry.at
  })
  if (!times.Submitted) times.Submitted = request.createdAt
  return times
}

/** Four-step progress for Submitted → Reviewed → In Progress → Resolved. */
export function StatusProgress({ request }) {
  const times = statusTimes(request)
  const currentIndex = Math.max(0, STATUSES.indexOf(request.status))

  return (
    <ol className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
      {STATUSES.map((status, index) => {
        const reached = index <= currentIndex
        const isCurrent = index === currentIndex
        return (
          <li
            key={status}
            className={`relative rounded-2xl border px-4 py-3.5 ${
              isCurrent
                ? 'border-teal-800/30 bg-mint/70'
                : reached
                  ? 'border-line bg-white/70'
                  : 'border-dashed border-line bg-white/40'
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold ${
                  reached ? 'bg-teal-800 text-white' : 'border border-line bg-white text-muted'
                }`}
              >
                {reached ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <p className={`text-[13px] font-semibold ${reached ? 'text-teal-950' : 'text-muted'}`}>
                {status}
              </p>
            </div>
            <p className="mt-2 text-[11px] text-muted">
              {times[status] ? formatDateTime(times[status]) : 'Not yet'}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-muted/90">{STATUS_HINTS[status]}</p>
          </li>
        )
      })}
    </ol>
  )
}

const ENTRY_META = {
  created: { icon: FilePlus2, label: 'Submitted', tone: 'bg-mint text-teal-800' },
  status: { icon: Sparkles, label: 'Status update', tone: 'bg-sky text-teal-900' },
  update: { icon: MessageSquare, label: 'Message from the team', tone: 'bg-sand text-[#8A6413]' },
  attachment: { icon: Paperclip, label: 'Documents', tone: 'bg-stone text-ink/70' },
  note: { icon: Lock, label: 'Internal note', tone: 'bg-white text-ink/70 border border-line' },
}

/**
 * Full activity history. Internal notes are only returned when `staff` is true,
 * so a student can never render them.
 */
export function ActivityTimeline({ request, staff = false, limit }) {
  const entries = (request.history || [])
    .filter((entry) => staff || !entry.internal)
    .slice()
    .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())

  const visible = typeof limit === 'number' ? entries.slice(-limit).reverse() : entries.slice().reverse()

  if (visible.length === 0) {
    return <p className="text-sm text-muted">No activity recorded yet.</p>
  }

  return (
    <ol className="space-y-2.5">
      {visible.map((entry) => {
        const meta = ENTRY_META[entry.type] || ENTRY_META.status
        const Icon = meta.icon
        return (
          <li
            key={entry.id}
            className={`flex gap-3 rounded-2xl border p-3.5 ${
              entry.internal
                ? 'border-dashed border-[#D9CDB4] bg-[#FBF6E9]'
                : 'border-line/80 bg-white/70'
            }`}
          >
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${meta.tone}`}>
              <Icon className="h-4 w-4" strokeWidth={1.8} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="text-[13px] font-semibold text-teal-950">
                  {entry.type === 'status' ? `Status: ${entry.status}` : meta.label}
                </p>
                {entry.internal && (
                  <span className="rounded-full bg-ink/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink/70">
                    Staff only
                  </span>
                )}
                <span className="text-[11px] text-muted">{formatDateTime(entry.at)}</span>
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-ink/80">{entry.text}</p>
              <p className="mt-1 text-[11px] text-muted">By {entry.by}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
