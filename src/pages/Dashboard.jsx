import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Briefcase,
  CheckCircle2,
  Clock3,
  FileText,
  GraduationCap,
  Heart,
  Home,
  IndianRupee,
  Library,
  LifeBuoy,
  Loader,
  Search,
  Settings,
  Users,
} from 'lucide-react'
import campusImage from '../assets/campus.jpg'
import { PriorityBadge, StatusBadge } from '../components/Badges.jsx'
import { formatDate, timeAgo } from '../utils/format.js'
import { getPublicHistory, getStatusCounts } from '../utils/requestHelpers.js'

const CATEGORIES = [
  {
    key: 'academic',
    title: 'Academic Support',
    text: 'Attendance, coursework and academic progress.',
    tone: 'bg-mint',
    icon: GraduationCap,
    seed: 'I am struggling with my coursework and need academic guidance.',
  },
  {
    key: 'financial',
    title: 'Financial Assistance',
    text: 'Tuition fees, scholarships and funding.',
    tone: 'bg-sand',
    icon: IndianRupee,
    seed: 'I am having trouble paying my tuition fees and need financial help.',
  },
  {
    key: 'mental',
    title: 'Mental Wellbeing',
    text: 'Counselling and emotional support.',
    tone: 'bg-blush',
    icon: Heart,
    seed: 'I feel stressed and overwhelmed with my studies.',
  },
  {
    key: 'career',
    title: 'Career Guidance',
    text: 'Internships, placements and career planning.',
    tone: 'bg-lilac',
    icon: Briefcase,
    seed: 'I need help finding an internship.',
  },
  {
    key: 'accommodation',
    title: 'Accommodation',
    text: 'Housing, hostel and campus living.',
    tone: 'bg-stone',
    icon: Home,
    seed: 'I am having problems with my accommodation.',
  },
  {
    key: 'personal',
    title: 'Personal Support',
    text: 'Family, health or personal difficulties.',
    tone: 'bg-sky',
    icon: Users,
    seed: 'I am dealing with a personal situation that is affecting my studies.',
  },
  {
    key: 'general',
    title: 'General Student Support',
    text: 'Not sure where to start? Tell us what is happening.',
    tone: 'bg-mint/70',
    icon: LifeBuoy,
    seed: 'I need help but I am not sure which department to contact.',
  },
  {
    key: 'resources',
    title: 'Resource Centre',
    text: 'Guides, FAQs and the full department directory.',
    tone: 'bg-white',
    icon: Library,
    action: 'resources',
  },
]

export default function Dashboard({
  user,
  requests,
  notifications,
  query,
  onGetSupport,
  onNavigate,
  onOpenRequest,
}) {
  const { total, pending, inProgress, resolved } = getStatusCounts(requests)
  const recent = requests.slice(0, 3)

  const activity = requests
    .flatMap((request) => getPublicHistory(request).map((entry) => ({ ...entry, request })))
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 5)

  const search = query.trim().toLowerCase()
  const filteredCategories = CATEGORIES.filter((category) => {
    if (!search) return true
    return `${category.title} ${category.text}`.toLowerCase().includes(search)
  })

  const openCategory = (category) => {
    if (category.action === 'resources') onNavigate('resources')
    else onGetSupport(category.seed || '')
  }

  return (
    <div className="page-shell space-y-7">
      <section className="relative">
        <div className="grid items-center gap-8 lg:grid-cols-[1.04fr_0.96fr]">
          <div className="relative z-10 max-w-[600px]">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/70 px-3.5 py-1.5 text-[12px] font-medium text-ink/75">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
              One campus. Every support. Connected.
            </span>

            <h1 className="mt-4 font-serif text-[36px] leading-[1.05] text-teal-950 sm:text-[46px] xl:text-[52px]">
              Welcome, <span className="italic text-teal-700">{user.name}</span>
            </h1>
            <p className="mt-3 max-w-[500px] text-[15px] leading-relaxed text-muted">
              {total > 0
                ? `You have ${total} support request${total === 1 ? '' : 's'} on record, and ${pending + inProgress} still open. Start a new request or follow an update below.`
                : 'Describe what is happening and Campus Connect will route your concern to the right university team.'}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={() => onGetSupport('')} className="btn-primary">
                Get Support
                <ArrowRight className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => onNavigate('requests')} className="btn-outline">
                My Requests
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="relative">
            <div
              className="pointer-events-none absolute -right-4 -top-5 h-[260px] w-[260px] rounded-full bg-mint/80 sm:h-[300px] sm:w-[300px]"
              aria-hidden="true"
            />
            <div className="hero-image-mask relative overflow-hidden shadow-soft">
              <img
                src={campusImage}
                alt="Campus buildings and lawn"
                className="h-[230px] w-full object-cover sm:h-[300px]"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-teal-950/20 via-transparent to-transparent" />
            </div>

            <div className="absolute -bottom-5 left-3 flex items-center gap-3 rounded-2xl border border-line bg-white/95 px-4 py-3 shadow-card">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-800 text-white">
                <LifeBuoy className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] uppercase tracking-[0.12em] text-muted">Open requests</p>
                <p className="text-sm font-semibold text-teal-950">
                  {pending + inProgress} in the support queue
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4" aria-label="Request overview">
        <StatCard label="Total requests" value={total} icon={FileText} tone="bg-sky" />
        <StatCard label="Pending" value={pending} icon={Clock3} tone="bg-sand" />
        <StatCard label="In progress" value={inProgress} icon={Loader} tone="bg-mint" />
        <StatCard label="Resolved" value={resolved} icon={CheckCircle2} tone="bg-lilac" />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        <div className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[22px] text-teal-950">Recent requests</h2>
            <button
              type="button"
              onClick={() => onNavigate('requests')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-800 transition-colors hover:text-teal-600"
            >
              View all
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          {recent.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-line bg-white/50 px-5 py-8 text-center">
              <p className="font-medium text-teal-950">No support requests yet.</p>
              <p className="mx-auto mt-1 max-w-[340px] text-sm text-muted">
                Describe what is happening and we will find the right team for you.
              </p>
              <button type="button" onClick={() => onGetSupport('')} className="btn-outline mt-4">
                Start a request
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {recent.map((request) => (
                <li key={request.id}>
                  <button
                    type="button"
                    onClick={() => onOpenRequest(request)}
                    className="group w-full rounded-2xl border border-line/80 bg-white/70 px-4 py-3.5 text-left transition-all hover:border-teal-800/20 hover:shadow-card"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[12px] font-semibold tracking-wide text-teal-900">
                        {request.id}
                      </span>
                      <StatusBadge status={request.status} />
                      <span className="ml-auto text-[11px] text-muted">
                        {formatDate(request.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-ink">{request.category}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <PriorityBadge priority={request.priority} />
                      <span className="text-xs text-muted">{request.department}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card flex flex-col p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-[22px] text-teal-950">
              <Bell className="h-[18px] w-[18px] text-teal-700" />
              Notifications
            </h2>
            <span className="rounded-full bg-ivory px-2.5 py-0.5 text-[11px] font-semibold text-muted">
              {notifications.length}
            </span>
          </div>

          {notifications.length === 0 ? (
            <div className="mt-4 flex flex-1 flex-col items-start justify-center rounded-2xl border border-dashed border-line bg-white/40 px-5 py-7">
              <p className="text-sm font-medium text-teal-950">Nothing new right now.</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Status changes and messages from the support team appear here.
              </p>
            </div>
          ) : (
            <ul className="mt-3 flex-1 space-y-1.5">
              {notifications.slice(0, 3).map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onOpenRequest(item.requestId)}
                    className="w-full rounded-2xl border border-line/70 bg-white/60 px-3.5 py-2.5 text-left transition-colors hover:border-teal-800/25 hover:bg-white"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[13px] font-semibold text-teal-950">{item.title}</p>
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

          <button
            type="button"
            onClick={() => onNavigate('tracking')}
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-teal-800 transition-colors hover:text-teal-600"
          >
            Track request progress
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      <section aria-labelledby="support-heading">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="support-heading" className="text-[22px] text-teal-950">
              Find the right support
            </h2>
            <p className="mt-0.5 text-[13px] text-muted">
              Pick a topic, or just describe what is happening.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onGetSupport('')}
            className="text-sm font-medium text-teal-800 hover:text-teal-600"
          >
            Describe it instead
          </button>
        </div>

        {filteredCategories.length === 0 ? (
          <div className="mt-3 flex flex-col items-center gap-2 rounded-[24px] border border-dashed border-line bg-white/50 px-6 py-10 text-center">
            <Search className="h-5 w-5 text-muted" />
            <p className="text-sm font-medium text-ink">No support topics match “{query}”.</p>
            <button type="button" onClick={() => onNavigate('resources')} className="btn-quiet mt-1">
              Browse the resource centre
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {filteredCategories.map((category) => (
              <CategoryCard key={category.key} category={category} onSelect={openCategory} />
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        <div className="card p-5 sm:p-6">
          <h2 className="text-[22px] text-teal-950">Recent activity</h2>
          {activity.length === 0 ? (
            <p className="mt-3 text-sm text-muted">
              Activity from your requests will appear here after you submit one.
            </p>
          ) : (
            <ul className="mt-3 space-y-1.5">
              {activity.map((entry) => (
                <li key={entry.id} className="flex gap-3 rounded-2xl px-1 py-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-700" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] leading-relaxed text-ink/85">{entry.text}</p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      <button
                        type="button"
                        onClick={() => onOpenRequest(entry.request)}
                        className="font-semibold text-teal-900 hover:underline"
                      >
                        {entry.request.id}
                      </button>{' '}
                      · {timeAgo(entry.at)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-[26px] border border-line/80 bg-teal-800 p-5 text-white shadow-soft sm:p-6">
          <h2 className="text-[22px] leading-tight">Quick links</h2>
          <p className="mt-1 text-sm text-white/70">
            Everything else you need, one step away.
          </p>
          <div className="mt-4 space-y-2">
            <QuickLink
              icon={Library}
              label="Resource centre"
              hint="Guides, FAQs and departments"
              onClick={() => onNavigate('resources')}
            />
            <QuickLink
              icon={FileText}
              label="My Requests"
              hint="Every request you submitted"
              onClick={() => onNavigate('requests')}
            />
            <QuickLink
              icon={Settings}
              label="Settings"
              hint="Profile, notifications and privacy"
              onClick={() => onNavigate('settings')}
            />
          </div>
        </div>
      </section>
    </div>
  )
}

function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <div className="flex items-center gap-3 rounded-[22px] border border-line/80 bg-white/70 px-4 py-3.5">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${tone} text-teal-900`}>
        <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-[0.12em] text-muted">{label}</p>
        <p className="font-sans text-[22px] font-semibold leading-tight text-teal-950">{value}</p>
      </div>
    </div>
  )
}

function CategoryCard({ category, onSelect }) {
  const Icon = category.icon
  return (
    <button
      type="button"
      onClick={() => onSelect(category)}
      className={`group relative flex flex-col items-start rounded-[22px] border border-white/60 ${category.tone} p-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft`}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/80 text-teal-900 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.6)]">
        <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
      </span>
      <h3 className="mt-3 pr-6 font-sans text-[14px] font-semibold text-teal-950">{category.title}</h3>
      <p className="mt-1 pr-6 text-[12px] leading-relaxed text-ink/65">{category.text}</p>
      <span className="absolute bottom-4 right-4 flex h-6 w-6 items-center justify-center rounded-full bg-white/80 text-teal-900 transition-transform duration-300 group-hover:translate-x-0.5">
        <ArrowRight className="h-3.5 w-3.5" />
      </span>
    </button>
  )
}

function QuickLink({ icon: Icon, label, hint, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-3 rounded-2xl bg-white/10 px-3.5 py-2.5 text-left transition-colors hover:bg-white/15"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white">
        <Icon className="h-4 w-4" strokeWidth={1.7} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-medium text-white">{label}</span>
        <span className="block truncate text-[11px] text-white/60">{hint}</span>
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 text-white/60 transition-transform group-hover:translate-x-0.5" />
    </button>
  )
}
