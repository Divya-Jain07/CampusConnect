import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  CircleHelp,
  Clock3,
  FileCheck2,
  Loader2,
  Lock,
  MessageSquare,
  Pencil,
  Send,
  ShieldCheck,
  TriangleAlert,
  UserRound,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import AttachmentPicker from '../components/AttachmentPicker.jsx'
import { PriorityBadge, UrgentNotice } from '../components/Badges.jsx'
import { classifyConcern } from '../utils/classify.js'
import {
  answeredList,
  answersNeedEscalation,
  EMERGENCY_RESULT,
  getFollowUps,
  raisePriority,
  SAFETY_QUESTION,
} from '../utils/triage.js'
import { formatDateTime } from '../utils/format.js'
import { MAX_DESCRIPTION_LENGTH, validateDescription } from '../utils/validation.js'

const EXAMPLES = [
  "I'm having financial difficulties and haven't been able to pay my semester fees. Because of this, I'm worried about attending classes.",
  'I am failing my mathematics subject and need academic guidance.',
  'I feel stressed and overwhelmed with my studies.',
  'I need help finding an internship.',
]

const STEPS = ['Safety check', 'Describe', 'Review', 'Submit']
const EMERGENCY_TEXT =
  'Student reported an immediate safety concern during the safety check and asked for urgent human support.'

export default function Assistant({ initialText = '', user, onSubmit, onNavigate, onTrack }) {
  const [text, setText] = useState(initialText)
  const [phase, setPhase] = useState('safety')
  const [result, setResult] = useState(null)
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [skipped, setSkipped] = useState([])
  const [humanRequested, setHumanRequested] = useState(false)
  const [files, setFiles] = useState([])
  const [fileError, setFileError] = useState('')
  const [error, setError] = useState('')
  const [duplicate, setDuplicate] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(null)
  const timerRef = useRef(null)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const stepIndex =
    phase === 'safety' || phase === 'emergency'
      ? 0
      : phase === 'describe' || phase === 'analysing'
        ? 1
        : phase === 'done'
          ? 3
          : 2

  const canAskForPerson = !['done', 'emergency'].includes(phase)
  const displayPriority =
    result && humanRequested ? raisePriority(result.priority, 'High') : result?.priority

  function analyse(event) {
    event?.preventDefault()
    const check = validateDescription(text)
    if (!check.ok) {
      setError(check.error)
      return
    }
    setError('')
    setDuplicate(null)
    setPhase('analysing')
    timerRef.current = setTimeout(() => {
      const classification = classifyConcern(text)
      setResult(classification)
      if (classification.priority !== 'Urgent' && classification.needsClarification) {
        setQuestions(getFollowUps(classification.categoryKey))
        setAnswers({})
        setSkipped([])
        setPhase('questions')
      } else {
        setQuestions([])
        setPhase('result')
      }
    }, 450)
  }

  function showResult() {
    if (result && answersNeedEscalation(questions, answers)) {
      setResult({ ...result, priority: 'Urgent', escalated: true })
    }
    setPhase('result')
  }

  function toggleAnswer(questionId, option) {
    setSkipped((previous) => previous.filter((id) => id !== questionId))
    setAnswers((previous) => ({ ...previous, [questionId]: option }))
  }

  function skipQuestion(questionId) {
    setAnswers((previous) => {
      const next = { ...previous }
      delete next[questionId]
      return next
    })
    setSkipped((previous) => (previous.includes(questionId) ? previous : [...previous, questionId]))
  }

  async function submit(finalResult, description) {
    if (!finalResult || submitting) return
    setSubmitting(true)
    setError('')
    const outcome = await onSubmit({
      description,
      answers: answeredList(questions, answers),
      result: finalResult,
      humanRequested,
      files,
    })
    setSubmitting(false)

    if (outcome.duplicate) {
      setDuplicate(outcome.request)
      return
    }
    setSubmitted(outcome.request)
    setPhase('done')
  }

  function submitReviewed() {
    if (!result) return
    submit(
      {
        ...result,
        priority: humanRequested ? raisePriority(result.priority, 'High') : result.priority,
      },
      text.trim(),
    )
  }

  function submitEmergency() {
    submit(EMERGENCY_RESULT, text.trim() || EMERGENCY_TEXT)
  }

  function startOver() {
    setText('')
    setPhase('safety')
    setResult(null)
    setQuestions([])
    setAnswers({})
    setSkipped([])
    setHumanRequested(false)
    setFiles([])
    setFileError('')
    setError('')
    setDuplicate(null)
    setSubmitted(null)
  }

  return (
    <div className="page-shell">
      <header className="max-w-[720px]">
        <p className="label">Smart Support Assistant</p>
        <h1 className="mt-2 text-[32px] leading-tight text-teal-950 sm:text-[38px]">
          Find the right support
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          Describe your situation in your own words. We will suggest a category, a priority and the
          university team that can help.
        </p>
      </header>

      <ol className="mt-6 flex flex-wrap items-center gap-2 sm:gap-3" aria-label="Progress">
        {STEPS.map((step, index) => {
          const active = index === stepIndex
          const complete = index < stepIndex
          return (
            <li key={step} className="flex items-center gap-2 sm:gap-3">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold ${
                  complete
                    ? 'bg-teal-800 text-white'
                    : active
                      ? 'border border-teal-800 bg-white text-teal-900'
                      : 'border border-line bg-white/60 text-muted'
                }`}
              >
                {complete ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span className={`text-xs font-medium ${active ? 'text-teal-950' : 'text-muted'}`}>
                {step}
              </span>
              {index < STEPS.length - 1 && (
                <span className="h-px w-6 bg-line sm:w-10" aria-hidden="true" />
              )}
            </li>
          )
        })}
      </ol>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-4">
          {humanRequested && canAskForPerson && (
            <p className="flex items-start gap-2 rounded-2xl border border-teal-800/20 bg-mint/70 px-4 py-3 text-[13px] leading-relaxed text-teal-900">
              <UserRound className="mt-0.5 h-4 w-4 shrink-0" />
              Human support requested. Your request will be marked for prompt review, and the team
              will contact you.
            </p>
          )}

          {phase === 'safety' && (
            <div className="card animate-fade-up p-6 sm:p-8">
              <span className="inline-flex items-center gap-2 rounded-full bg-mint px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-teal-800">
                <ShieldCheck className="h-3.5 w-3.5" />
                Before we start
              </span>
              <h2 className="mt-3 text-[24px] leading-snug text-teal-950">{SAFETY_QUESTION}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                This one question helps us put urgent situations first. You can also ask for a
                person at any time.
              </p>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setPhase('emergency')}
                  className="btn h-11 justify-center bg-[#9B2C2C] px-5 text-white hover:bg-[#842323]"
                >
                  <TriangleAlert className="h-4 w-4" />
                  Yes, I need help now
                </button>
                <button
                  type="button"
                  onClick={() => setPhase('describe')}
                  className="btn-outline justify-center"
                >
                  No, I need support with something else
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted">
                <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                If you are in immediate danger, contact your local emergency number or campus
                security now.
              </p>
            </div>
          )}

          {phase === 'emergency' && (
            <div className="card animate-fade-up border-[#E9C0C0] p-6 sm:p-8">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FBEAEA] text-[#9B2C2C]">
                <TriangleAlert className="h-5 w-5" />
              </span>
              <h2 className="mt-3 text-[26px] leading-tight text-teal-950">Get help now</h2>
              <ul className="mt-3 space-y-2 text-[14px] leading-relaxed text-ink/85">
                <li>Contact your local emergency number or campus security immediately.</li>
                <li>Go to the nearest staffed reception and ask someone to stay with you.</li>
                <li>Tell a friend, warden or family member where you are.</li>
                <li>Do not wait for a written request to be reviewed.</li>
              </ul>
              <p className="mt-3 rounded-2xl border border-line bg-white/70 px-4 py-3 text-[13px] leading-relaxed text-muted">
                Campus Connect cannot contact emergency services for you. The button below creates
                an Urgent request so the university support team sees it as soon as they open the
                staff workspace.
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={submitEmergency}
                  disabled={submitting}
                  className="btn h-11 bg-[#9B2C2C] px-5 text-white hover:bg-[#842323]"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Create urgent request
                </button>
                <button type="button" onClick={() => setPhase('safety')} className="btn-quiet h-11">
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
              </div>
            </div>
          )}

          {phase === 'describe' && (
            <form onSubmit={analyse} className="card animate-fade-up p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mint text-teal-800">
                  <MessageSquare className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <div>
                  <h2 className="text-[24px] leading-tight text-teal-950">
                    Tell us what&apos;s happening.
                  </h2>
                  <p className="mt-1 text-sm text-muted">We&apos;ll help you find the right support.</p>
                </div>
              </div>

              <label htmlFor="concern" className="label mt-6 block">
                Your concern
              </label>
              <textarea
                id="concern"
                value={text}
                onChange={(event) => {
                  setText(event.target.value)
                  if (error) setError('')
                }}
                rows={6}
                maxLength={MAX_DESCRIPTION_LENGTH + 200}
                placeholder="For example: I'm having financial difficulties and haven't been able to pay my semester fees. Because of this, I'm worried about attending classes."
                className="field mt-2 resize-y leading-relaxed"
                autoFocus
              />
              <div className="mt-1.5 flex items-center justify-between text-xs text-muted">
                <span>You do not need to know which department to contact.</span>
                <span>
                  {text.length}/{MAX_DESCRIPTION_LENGTH}
                </span>
              </div>

              {error && (
                <p
                  className="mt-3 flex items-start gap-2 rounded-xl border border-[#E9C0C0] bg-[#FCEFEF] px-3 py-2 text-xs text-[#8C3A3A]"
                  role="alert"
                >
                  <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {error}
                </p>
              )}

              <div className="mt-4">
                <p className="text-xs font-medium text-ink/70">Try an example</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {EXAMPLES.map((example, index) => (
                    <button
                      key={example}
                      type="button"
                      onClick={() => {
                        setText(example)
                        setError('')
                      }}
                      className="chip border-line bg-white/70 text-ink/75 hover:border-teal-800/30 hover:bg-white hover:text-teal-900"
                    >
                      Example {index + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line/80 pt-5">
                <p className="flex items-center gap-2 text-xs text-muted">
                  <Lock className="h-3.5 w-3.5" />
                  Saved in this browser only.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPhase('emergency')}
                    className="text-xs font-medium text-[#9B2C2C] underline-offset-4 hover:underline"
                  >
                    In immediate danger?
                  </button>
                  <button type="submit" className="btn-primary" disabled={!text.trim()}>
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </form>
          )}

          {phase === 'analysing' && (
            <div className="card flex flex-col items-center px-6 py-14 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-mint text-teal-800">
                <Loader2 className="h-6 w-6 animate-spin" />
              </span>
              <p className="mt-4 text-lg font-medium text-teal-950">Reading your description…</p>
              <p className="mt-1 text-sm text-muted">
                Matching keywords against the support directory.
              </p>
            </div>
          )}

          {phase === 'questions' && result && (
            <div className="card animate-fade-up p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="label">We think this is about</span>
                <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-teal-900">
                  {result.categoryLabel}
                </span>
              </div>
              <h2 className="mt-3 text-[24px] leading-tight text-teal-950">A few quick questions</h2>
              <p className="mt-1 text-sm text-muted">
                These help the support team act faster. Answer what you can, or skip a question.
              </p>

              <div className="mt-5 space-y-4">
                {questions.map((question, index) => (
                  <fieldset
                    key={question.id}
                    className="rounded-2xl border border-line bg-white/50 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <legend className="text-sm font-medium text-ink">
                        {index + 1}. {question.question}
                      </legend>
                      {question.essential ? (
                        <span className="rounded-full bg-ivory px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
                          Asked for safety
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => skipQuestion(question.id)}
                          className="text-[11px] font-medium text-muted underline-offset-4 hover:text-teal-900 hover:underline"
                        >
                          {skipped.includes(question.id) ? 'Skipped' : 'Skip'}
                        </button>
                      )}
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {question.options.map((option) => {
                        const selected = answers[question.id] === option
                        return (
                          <button
                            key={option}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => toggleAnswer(question.id, option)}
                            className={`chip ${
                              selected
                                ? 'border-teal-800 bg-teal-800 text-white'
                                : 'border-line bg-white/70 text-ink/80 hover:border-teal-800/30 hover:bg-white'
                            }`}
                          >
                            {selected && <Check className="h-3.5 w-3.5" />}
                            {option}
                          </button>
                        )
                      })}
                    </div>
                  </fieldset>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line/80 pt-5">
                <button type="button" onClick={() => setPhase('describe')} className="btn-quiet">
                  <ArrowLeft className="h-4 w-4" />
                  Edit description
                </button>
                <button type="button" onClick={showResult} className="btn-primary">
                  See recommendation
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {phase === 'result' && result && (
            <div className="card animate-fade-up overflow-hidden">
              <div className="border-b border-line/80 bg-teal-800 px-6 py-5 text-white sm:px-8">
                <p className="text-[11px] uppercase tracking-[0.16em] text-white/60">
                  Recommended support
                </p>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-sans text-[22px] font-semibold tracking-[-0.01em]">
                    {result.department}
                  </h2>
                  <PriorityBadge priority={displayPriority} />
                </div>
                <p className="mt-1 text-sm text-white/70">
                  {result.related.length > 0
                    ? `Related team if needed: ${result.related.join(', ')}`
                    : 'Primary team for your concern'}
                </p>
              </div>

              <div className="space-y-5 px-6 py-6 sm:px-8">
                {displayPriority === 'Urgent' && <UrgentNotice compact />}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-line bg-white/70 px-4 py-3">
                    <p className="label">Issue category</p>
                    <p className="mt-1 text-sm font-medium text-ink">{result.categoryLabel}</p>
                  </div>
                  <div className="rounded-2xl border border-line bg-white/70 px-4 py-3">
                    <p className="label">Priority</p>
                    <div className="mt-1">
                      <PriorityBadge priority={displayPriority} />
                    </div>
                  </div>
                </div>

                <div>
                  <p className="label">Why this department</p>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink/85">{result.explanation}</p>
                  {result.matched.length > 0 && (
                    <p className="mt-2 text-xs text-muted">
                      Matched from your words: {result.matched.join(', ')}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-line bg-ivory px-4 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="label">Your description</p>
                    <button
                      type="button"
                      onClick={() => setPhase('describe')}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-800 hover:text-teal-600"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink/80">{text.trim()}</p>
                </div>

                {answeredList(questions, answers).length > 0 && (
                  <div>
                    <p className="label">Your answers</p>
                    <ul className="mt-2 space-y-1.5">
                      {answeredList(questions, answers).map((item) => (
                        <li key={item.question} className="text-[13px] text-muted">
                          <span className="text-ink/70">{item.question}</span>{' '}
                          <span className="font-medium text-ink">{item.answer}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <AttachmentPicker
                  files={files}
                  onChange={setFiles}
                  error={fileError}
                  onError={setFileError}
                  disabled={submitting}
                />

                {humanRequested && (
                  <div className="flex items-start gap-3 rounded-2xl border border-teal-800/15 bg-mint/70 p-4 text-sm text-teal-900">
                    <UserRound className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>
                      You asked for a person. This request will be marked for prompt human review,
                      and the support team can contact you.
                    </p>
                  </div>
                )}

                {result.categoryKey === 'mental' && (
                  <div className="flex items-start gap-3 rounded-2xl border border-teal-800/15 bg-mint/60 p-4 text-sm text-teal-900">
                    <CircleHelp className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>
                      Counselling Services is staffed by qualified university professionals. You do
                      not need a diagnosis to ask for support, and this page does not assess your
                      mental health.
                    </p>
                  </div>
                )}

                <p className="text-[11px] leading-relaxed text-muted">
                  Routing uses transparent keyword rules. It is not a clinical risk assessment. You
                  can review and edit everything above before you submit.
                </p>

                {duplicate && (
                  <p className="rounded-2xl border border-gold/50 bg-sand/60 px-4 py-3 text-[13px] leading-relaxed text-[#8A6413]">
                    You already submitted this request a moment ago as{' '}
                    <span className="font-semibold">{duplicate.id}</span>. Track that request
                    instead of creating a duplicate.
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/80 pt-5">
                  <button type="button" onClick={() => setPhase('describe')} className="btn-quiet">
                    <ArrowLeft className="h-4 w-4" />
                    Go back and edit
                  </button>
                  <button
                    type="button"
                    onClick={submitReviewed}
                    disabled={submitting || Boolean(duplicate)}
                    className="btn-primary"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    Submit request
                  </button>
                </div>
              </div>
            </div>
          )}

          {phase === 'done' && submitted && (
            <div className="card animate-fade-up overflow-hidden">
              <div className="flex flex-col items-center px-6 py-9 text-center sm:px-10">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-mint text-teal-800">
                  <BadgeCheck className="h-8 w-8" strokeWidth={1.6} />
                </span>
                <h2 className="mt-4 text-[28px] leading-tight text-teal-950">Request submitted</h2>
                <p className="mt-2 max-w-[460px] text-sm leading-relaxed text-muted">
                  {submitted.priority === 'Urgent'
                    ? 'Your request is marked Urgent and routed to the support team. Get emergency help now if you are in danger.'
                    : `Your request is now with ${submitted.department}. Keep the request ID below to track its progress.`}
                </p>

                <div className="mt-5 w-full max-w-[430px] rounded-2xl border border-line bg-ivory px-5 py-4 text-left">
                  <p className="label">Request ID</p>
                  <p className="mt-1 font-mono text-2xl font-semibold tracking-wide text-teal-900">
                    {submitted.id}
                  </p>
                  <div className="mt-3 space-y-1 text-xs text-muted">
                    <Row label="Status" value={submitted.status} />
                    <Row label="Department" value={submitted.department} />
                    <Row label="Priority" value={submitted.priority} />
                    <Row label="Submitted" value={formatDateTime(submitted.createdAt)} />
                    <Row
                      label="Documents"
                      value={
                        submitted.attachments?.length
                          ? `${submitted.attachments.length} attached`
                          : 'None'
                      }
                    />
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button type="button" onClick={() => onTrack(submitted)} className="btn-primary">
                    Track this request
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => onNavigate('home')} className="btn-outline">
                    Back to Home
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-muted">
                  <button
                    type="button"
                    onClick={() => onNavigate('requests')}
                    className="underline-offset-4 hover:text-teal-900 hover:underline"
                  >
                    View all requests
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={startOver}
                    className="underline-offset-4 hover:text-teal-900 hover:underline"
                  >
                    Submit another request
                  </button>
                </div>
              </div>

              <div className="grid gap-3 border-t border-line/80 bg-white/50 px-6 py-4 sm:grid-cols-3 sm:px-10">
                <Summary label="Category" value={submitted.category} />
                <Summary label="Priority" value={submitted.priority} />
                <Summary label="Student" value={user?.name || submitted.ownerName} />
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-teal-950">
              <FileCheck2 className="h-4 w-4 text-teal-700" />
              What happens next
            </p>
            <ol className="mt-3 space-y-3 text-[13px] leading-relaxed text-muted">
              {[
                'A short safety check puts urgent situations first.',
                'We match your words to a support topic and team.',
                'You review the category, priority and department.',
                'Staff update the status and you follow it in Tracking.',
              ].map((line, index) => (
                <li key={line} className="flex gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ivory text-[10px] font-semibold text-teal-900">
                    {index + 1}
                  </span>
                  {line}
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-[26px] border border-line bg-white/70 p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-teal-950">
              <UserRound className="h-4 w-4 text-teal-700" />
              Prefer to talk to a person?
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">
              Ask for human support at any time. Your request will be marked for prompt review.
            </p>
            <button
              type="button"
              onClick={() => setHumanRequested(true)}
              disabled={!canAskForPerson || humanRequested}
              className="btn-outline mt-3 h-10 w-full justify-center text-xs"
            >
              {humanRequested ? 'Human support requested' : 'Ask for a person'}
            </button>
          </div>

          <div className="rounded-[26px] border border-[#E9C0C0] bg-[#FCEFEF] p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#7F2626]">
              <TriangleAlert className="h-4 w-4" />
              In immediate danger?
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-[#8C3A3A]">
              Contact your local emergency number or campus security now. Automated routing cannot
              handle an emergency.
            </p>
            <button
              type="button"
              onClick={() => setPhase('emergency')}
              className="btn mt-3 h-9 w-full justify-center border border-[#D9A6A6] bg-white text-xs font-semibold text-[#8C3A3A] hover:bg-[#F9E4E4]"
            >
              Get emergency help
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span>{label}</span>
      <span className="font-semibold text-teal-900">{value}</span>
    </div>
  )
}

function Summary({ label, value }) {
  return (
    <div>
      <p className="label">{label}</p>
      <p className="mt-1 text-sm font-medium text-ink">{value}</p>
    </div>
  )
}
