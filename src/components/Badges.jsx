import { CheckCircle2, Clock3, Eye, Sparkles, TriangleAlert } from 'lucide-react'

const STATUS_STYLES = {
  Submitted: 'border-gold/40 bg-sand/70 text-[#8A6413]',
  Reviewed: 'border-teal-700/20 bg-sky text-teal-900',
  'In Progress': 'border-teal-700/25 bg-mint text-teal-800',
  Resolved: 'border-teal-800/20 bg-teal-800 text-white',
}

const STATUS_ICONS = {
  Submitted: Clock3,
  Reviewed: Eye,
  'In Progress': Sparkles,
  Resolved: CheckCircle2,
}

export function StatusBadge({ status, className = '' }) {
  const Icon = STATUS_ICONS[status] || Clock3
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
        STATUS_STYLES[status] || STATUS_STYLES.Submitted
      } ${className}`}
    >
      <Icon className="h-3.5 w-3.5" strokeWidth={2} />
      {status}
    </span>
  )
}

const PRIORITY_STYLES = {
  Normal: 'border-line bg-white/80 text-muted',
  High: 'border-[#E7C58B] bg-[#FBF1DE] text-[#8A6413]',
  Urgent: 'border-[#E7B4B4] bg-[#FBEAEA] text-[#9B2C2C]',
}

export function PriorityBadge({ priority, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
        PRIORITY_STYLES[priority] || PRIORITY_STYLES.Normal
      } ${className}`}
    >
      {priority === 'Urgent' && <TriangleAlert className="h-3.5 w-3.5" strokeWidth={2} />}
      {priority}
    </span>
  )
}

/** Urgent safety notice. Shown for any Urgent request, never a diagnosis. */
export function UrgentNotice({ compact = false }) {
  return (
    <div
      className={`rounded-2xl border border-[#E9C0C0] bg-[#FCEFEF] text-[#7F2626] ${
        compact ? 'p-4' : 'p-5'
      }`}
      role="alert"
    >
      <div className="flex items-start gap-3">
        <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2} />
        <div className="space-y-1 text-sm">
          <p className="font-semibold">If you are in immediate danger, get help now.</p>
          <p className="text-[#8C3A3A]">
            Contact your local emergency number or campus security immediately. Go to the nearest
            staffed reception and ask someone to stay with you. Do not wait for this request to be
            reviewed.
          </p>
        </div>
      </div>
    </div>
  )
}
