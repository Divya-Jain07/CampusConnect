import {
  ArrowRight,
  BookOpen,
  Briefcase,
  ChevronDown,
  ClipboardCheck,
  GraduationCap,
  Heart,
  Home,
  IndianRupee,
  Library,
  LifeBuoy,
  Search,
  Users,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { DEPARTMENT_DIRECTORY, FAQS } from '../data/campusKnowledge.js'
import { DEPARTMENTS } from '../utils/constants.js'

const CATEGORIES = [
  { id: 'All', label: 'All resources' },
  { id: 'Academic', label: 'Academic' },
  { id: 'Financial', label: 'Financial' },
  { id: 'Mental Wellbeing', label: 'Mental Wellbeing' },
  { id: 'Career', label: 'Career' },
  { id: 'Accommodation', label: 'Accommodation' },
  { id: 'Examination', label: 'Examination' },
  { id: 'General', label: 'General' },
]

const RESOURCES = [
  {
    id: 'academic',
    category: 'Academic',
    title: 'Academic guidance and study support',
    text: 'Academic Advising helps with module choices, study plans, missed classes and academic progress. Bring your module list and the dates that matter.',
    points: [
      'Ask for a study plan if several subjects are affected.',
      'Raise attendance problems early, before assessments begin.',
      'Your adviser can involve your department when needed.',
    ],
    icon: GraduationCap,
    tone: 'bg-mint',
  },
  {
    id: 'financial',
    category: 'Financial',
    title: 'Tuition, fees and funding',
    text: 'The Financial Aid Office reviews fee support, payment plans, scholarships and hardship funding. Explain what changed and what you have already paid.',
    points: [
      'Keep fee statements and payment records ready.',
      'Say whether the issue affects your attendance.',
      'Ask about instalment options before the deadline.',
    ],
    icon: IndianRupee,
    tone: 'bg-sand',
  },
  {
    id: 'wellbeing',
    category: 'Mental Wellbeing',
    title: 'Counselling and wellbeing support',
    text: 'Counselling Services offers confidential support from qualified professionals. You do not need a diagnosis or a clear explanation to ask for help.',
    points: [
      'Tell the team if you need to speak to someone soon.',
      'You can ask for a person at any point in the assistant.',
      'In immediate danger, contact emergency services or campus security first.',
    ],
    icon: Heart,
    tone: 'bg-blush',
  },
  {
    id: 'career',
    category: 'Career',
    title: 'Career guidance and internships',
    text: 'Career Services supports CV reviews, internship applications, placements and interview preparation. Come with a target role or simply a direction you are considering.',
    points: [
      'Ask for a CV or cover letter review.',
      'Check placement eligibility with your department.',
      'Use mock interviews before assessment centres.',
    ],
    icon: Briefcase,
    tone: 'bg-lilac',
  },
  {
    id: 'accommodation',
    category: 'Accommodation',
    title: 'Accommodation and housing support',
    text: 'The Housing Office manages campus residences, room changes, tenancy questions and housing difficulties. Describe the property and the problem clearly.',
    points: [
      'Include dates for any deadline or notice period.',
      'Report safety or maintenance issues immediately.',
      'Tell the team if you have nowhere safe to stay.',
    ],
    icon: Home,
    tone: 'bg-stone',
  },
  {
    id: 'exams',
    category: 'Examination',
    title: 'Examination support',
    text: 'The Examination Cell handles schedules, results, re-marks, re-assessments and examination rules. Academic Advising can help with the effects on your studies.',
    points: [
      'Note the exam, module code and result date.',
      'Check the deadlines for re-mark requests.',
      'Ask about alternative arrangements only through the official process.',
    ],
    icon: ClipboardCheck,
    tone: 'bg-sky',
  },
  {
    id: 'accessibility',
    category: 'Academic',
    title: 'Disability and accessibility adjustments',
    text: 'Disability Support arranges adjustments such as extra exam time, accessible materials and adapted teaching. You decide what to share and when.',
    points: [
      'Request adjustments before assessment deadlines.',
      'Share existing documentation only if you are comfortable doing so.',
      'Ask for a review if your needs change during the year.',
    ],
    icon: Users,
    tone: 'bg-white',
  },
  {
    id: 'general',
    category: 'General',
    title: 'General student support',
    text: 'If your concern does not fit one team, the Student Support Centre reads it and connects you with the right service. You never need to know the department name.',
    points: [
      'Describe what is happening in your own words.',
      'Say what outcome would help you most.',
      'Ask for human support at any time in the assistant.',
    ],
    icon: LifeBuoy,
    tone: 'bg-mint/70',
  },
  {
    id: 'library',
    category: 'Academic',
    title: 'Library and study resources',
    text: 'Library Services helps with books, journals, databases, referencing and study space. Use the library catalogue and subject guides before you submit a request.',
    points: [
      'Ask for referencing help with the style your course uses.',
      'Book a study space during assessment periods.',
      'Report missing or inaccessible resources.',
    ],
    icon: Library,
    tone: 'bg-white',
  },
]

export default function Resources({ query, onGetSupport }) {
  const [category, setCategory] = useState('All')
  const [openFaq, setOpenFaq] = useState(0)

  const search = query.trim().toLowerCase()

  const filtered = useMemo(() => {
    return RESOURCES.filter((resource) => {
      if (category !== 'All' && resource.category !== category) return false
      if (!search) return true
      return `${resource.title} ${resource.text} ${resource.category} ${resource.points.join(' ')}`
        .toLowerCase()
        .includes(search)
    })
  }, [category, search])

  return (
    <div className="page-shell space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label">Resources</p>
          <h1 className="mt-2 text-[32px] leading-tight text-teal-950 sm:text-[38px]">
            Support resource centre
          </h1>
          <p className="mt-2 max-w-[580px] text-[15px] leading-relaxed text-muted">
            Guides for common student concerns, answers to frequent questions and the full support
            department directory.
          </p>
        </div>
        <button type="button" onClick={() => onGetSupport('')} className="btn-primary">
          Get Support
          <ArrowRight className="h-4 w-4" />
        </button>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setCategory(item.id)}
            aria-pressed={category === item.id}
            className={`chip ${
              category === item.id
                ? 'border-teal-800 bg-teal-800 text-white'
                : 'border-line bg-white/70 text-ink/75 hover:border-teal-800/30 hover:bg-white'
            }`}
          >
            {item.label}
          </button>
        ))}
        <span className="ml-auto text-xs text-muted">
          {filtered.length} resource{filtered.length === 1 ? '' : 's'}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[26px] border border-dashed border-line bg-white/50 px-6 py-14 text-center">
          <Search className="h-5 w-5 text-muted" />
          <p className="text-sm font-medium text-ink">
            {search ? `No resources match “${query}”.` : 'No resources in this category yet.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('All')
            }}
            className="btn-quiet mt-1"
          >
            Show all resources
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((resource) => {
            const Icon = resource.icon
            return (
              <article
                key={resource.id}
                className={`flex flex-col rounded-[24px] border border-white/60 ${resource.tone} p-5`}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/80 text-teal-900">
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                </span>
                <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-teal-800/70">
                  {resource.category}
                </p>
                <h2 className="mt-1 font-sans text-[16px] font-semibold leading-snug text-teal-950">
                  {resource.title}
                </h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink/70">{resource.text}</p>
                <ul className="mt-3 space-y-1.5">
                  {resource.points.map((point) => (
                    <li key={point} className="flex gap-2 text-[12px] leading-relaxed text-ink/65">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-teal-700/60" />
                      {point}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => onGetSupport('')}
                  className="mt-4 inline-flex items-center gap-1.5 self-start rounded-full bg-white/80 px-3.5 py-1.5 text-[12px] font-semibold text-teal-900 transition-colors hover:bg-white"
                >
                  Get support
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </article>
            )
          })}
        </div>
      )}

      <section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-[22px] text-teal-950">
            <BookOpen className="h-5 w-5 text-teal-700" />
            Frequently asked questions
          </h2>
          <div className="mt-3 divide-y divide-line/80">
            {FAQS.map((faq, index) => {
              const open = openFaq === index
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? -1 : index)}
                    aria-expanded={open}
                    className="flex w-full items-center justify-between gap-3 py-3.5 text-left"
                  >
                    <span className="text-[13.5px] font-medium text-ink">{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-muted transition-transform ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <p className="pb-3.5 text-[13px] leading-relaxed text-muted">{faq.a}</p>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="card p-5 sm:p-6">
          <h2 className="text-[22px] text-teal-950">Support department directory</h2>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">
            A request goes straight to the recommended team. Contact details are shared by the team
            once your request is open.
          </p>
          <ul className="mt-3 space-y-1.5">
            {DEPARTMENT_DIRECTORY.map(({ name, role }) => (
              <li key={name} className="rounded-2xl border border-line/70 bg-white/60 px-3.5 py-2.5">
                <p className="text-[13px] font-semibold text-teal-950">{name}</p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-muted">{role}</p>
              </li>
            ))}
          </ul>
          {DEPARTMENTS.length === DEPARTMENT_DIRECTORY.length && (
            <p className="mt-3 text-[11px] text-muted">
              All {DEPARTMENTS.length} support teams are listed. No phone numbers or email
              addresses are invented.
            </p>
          )}
        </div>
      </section>
    </div>
  )
}
