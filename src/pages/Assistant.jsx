import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  Loader2,
  MessageSquarePlus,
  Send,
  ShieldCheck,
  TriangleAlert,
  UserRound,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import AttachmentPicker from '../components/AttachmentPicker.jsx'
import { PriorityBadge, UrgentNotice } from '../components/Badges.jsx'
import { buildCoordinatedPlan } from '../utils/classify.js'
import { CONCERN_OPTIONS, IMPACT_OPTIONS } from '../utils/constants.js'
import {
  answersNeedEscalation,
  EMERGENCY_RESULT,
  getFollowUpsForConcerns,
  raisePriority,
  SAFETY_QUESTION,
} from '../utils/triage.js'
import { getRequestReferrals } from '../utils/requestHelpers.js'
import { formatDateTime } from '../utils/format.js'
import { MAX_DESCRIPTION_LENGTH } from '../utils/validation.js'

const STEPS = ['Safety check', 'Concerns', 'Follow-up', 'Impact', 'Review', 'Submit']
const EMERGENCY_TEXT =
  'Student reported an immediate safety concern during the safety check and asked for urgent human support.'

export default function Assistant({
  initialText = '',
  user,
  anonymousMode = false,
  anonymousUsername = '',
  onSubmit,
  onNavigate,
  onTrack,
}) {
  const [phase, setPhase] = useState('safety')
  const [selectedConcerns, setSelectedConcerns] = useState([])
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [skipped, setSkipped] = useState([])
  const [overallImpact, setOverallImpact] = useState('')
  const [text, setText] = useState(initialText)
  const [humanRequested, setHumanRequested] = useState(false)
  const [files, setFiles] = useState([])
  const [filePermissions, setFilePermissions] = useState([])
  const [privacyAck, setPrivacyAck] = useState('')
  const [consentConfirmed, setConsentConfirmed] = useState(false)
  const [fileError, setFileError] = useState('')
  const [error, setError] = useState('')
  const [duplicate, setDuplicate] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(null)
  const [notesOpen, setNotesOpen] = useState(() => Boolean(initialText?.trim()))
  const [infoOpen, setInfoOpen] = useState(false)

  const questions = useMemo(
    () => getFollowUpsForConcerns(selectedConcerns),
    [selectedConcerns],
  )

  const currentQuestion = questions[questionIndex] || null
  const escalated = answersNeedEscalation(questions, answers)

  const plan = useMemo(() => {
    if (phase !== 'review' && phase !== 'consent') return null
    return buildCoordinatedPlan({
      concernKeys: selectedConcerns,
      questions,
      answers,
      overallImpact,
      description: text,
      escalated,
    })
  }, [phase, selectedConcerns, questions, answers, overallImpact, text, escalated])

  const stepIndex =
    phase === 'safety' || phase === 'emergency'
      ? 0
      : phase === 'concerns'
        ? 1
        : phase === 'followup'
          ? 2
          : phase === 'impact'
            ? 3
            : phase === 'done'
              ? 5
              : 4

  const canAskForPerson = !['done', 'emergency'].includes(phase)
  const displayPriority =
    plan && humanRequested ? raisePriority(plan.priority, 'High') : plan?.priority

  const progressPercent = useMemo(() => {
    if (phase === 'done') return 100
    const subProgress =
      phase === 'followup' && questions.length > 0
        ? (questionIndex + 1) / (questions.length + 1)
        : 0
    const raw = ((stepIndex + subProgress) / (STEPS.length - 1)) * 100
    return Math.min(100, Math.max(8, Math.round(raw)))
  }, [phase, stepIndex, questionIndex, questions.length])

  function toggleConcern(key) {
    setError('')
    setSelectedConcerns((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    )
  }

  function continueFromConcerns() {
    if (selectedConcerns.length === 0) {
      setError('Please select at least one area that applies to you.')
      return
    }
    setError('')
    const nextQuestions = getFollowUpsForConcerns(selectedConcerns)
    if (nextQuestions.length > 0) {
      setQuestionIndex(0)
      setPhase('followup')
    } else {
      setPhase('impact')
    }
  }

  function selectAnswer(questionId, option) {
    setSkipped((prev) => prev.filter((id) => id !== questionId))
    setAnswers((prev) => ({ ...prev, [questionId]: option }))
  }

  function nextQuestion() {
    if (questionIndex + 1 < questions.length) {
      setQuestionIndex((idx) => idx + 1)
    } else {
      setPhase('impact')
    }
  }

  function prevQuestion() {
    if (questionIndex > 0) {
      setQuestionIndex((idx) => idx - 1)
    } else {
      setPhase('concerns')
    }
  }

  function skipCurrentQuestion() {
    if (!currentQuestion) return
    setAnswers((prev) => {
      const next = { ...prev }
      delete next[currentQuestion.id]
      return next
    })
    setSkipped((prev) =>
      prev.includes(currentQuestion.id) ? prev : [...prev, currentQuestion.id],
    )
    nextQuestion()
  }

  function continueFromImpact(event) {
    event?.preventDefault()
    if (!overallImpact) {
      setError('Please choose how frequently these issues affect your everyday life.')
      return
    }
    setError('')
    setPhase('review')
  }

  function handleFilesChange(nextFiles) {
    setFiles(nextFiles)
    setFilePermissions((prev) => nextFiles.map((_, idx) => prev[idx] || {}))
    setError('')
  }

  function handlePermissionChange(fileIndex, department, allowed) {
    setFilePermissions((prev) =>
      prev.map((perms, idx) =>
        idx === fileIndex ? { ...perms, [department]: allowed } : perms,
      ),
    )
  }

  function goToConsentReview() {
    if (anonymousMode && files.length > 0 && !privacyAck) {
      setError('Please choose how you want to handle your uploaded document(s) under Anonymous Support Mode.')
      return
    }
    setError('')
    setConsentConfirmed(false)
    setPhase('consent')
  }

  async function submitPlan(finalPlan, descriptionText) {
    if (!finalPlan || submitting) return
    setSubmitting(true)
    setError('')
    setDuplicate(null)

    const flatAnswers = questions
      .map((q) => ({ question: q.question, answer: answers[q.id] }))
      .filter((item) => Boolean(item.answer))

    const categoryAnswers = {}
    selectedConcerns.forEach((key) => {
      categoryAnswers[key] = questions
        .filter((q) => q.categoryKey === key && answers[q.id])
        .map((q) => ({ id: q.id, question: q.question, answer: answers[q.id] }))
    })

    const summaryDescription =
      descriptionText.trim() ||
      `Selected concerns: ${selectedConcerns
        .map((key) => CONCERN_OPTIONS.find((item) => item.key === key)?.label || key)
        .join(', ')}. Impact: ${overallImpact || 'Not specified'}.`

    const effectiveAnonymousMode =
      anonymousMode && privacyAck !== 'share_original_with_identity'

    const outcome = await onSubmit({
      description: summaryDescription,
      answers: flatAnswers,
      result: finalPlan,
      humanRequested,
      files,
      filePermissions,
      anonymousMode: effectiveAnonymousMode,
      anonymousUsername: effectiveAnonymousMode ? anonymousUsername : '',
      selectedConcerns,
      categoryAnswers,
      overallImpact,
      referrals: finalPlan.referrals || [],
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
    if (!plan) return
    submitPlan(
      {
        ...plan,
        priority: humanRequested ? raisePriority(plan.priority, 'High') : plan.priority,
      },
      text,
    )
  }

  function submitEmergency() {
    submitPlan(EMERGENCY_RESULT, text.trim() || EMERGENCY_TEXT)
  }

  function startOver() {
    setPhase('safety')
    setSelectedConcerns([])
    setQuestionIndex(0)
    setAnswers({})
    setSkipped([])
    setOverallImpact('')
    setText('')
    setHumanRequested(false)
    setFiles([])
    setFilePermissions([])
    setPrivacyAck('')
    setConsentConfirmed(false)
    setFileError('')
    setError('')
    setDuplicate(null)
    setSubmitted(null)
    setNotesOpen(Boolean(initialText?.trim()))
    setInfoOpen(false)
  }

  return (
    <div className="mx-auto w-full max-w-[680px] py-2 sm:py-4">
      {phase !== 'done' && phase !== 'emergency' && (
        <div className="mb-5">
          <div className="flex items-center justify-between gap-3 text-xs font-medium text-muted">
            <span>
              Step {stepIndex + 1} of {STEPS.length} ·{' '}
              <span className="font-semibold text-teal-950">{STEPS[stepIndex]}</span>
            </span>
            {phase === 'followup' && questions.length > 0 && (
              <span>
                Question {questionIndex + 1} of {questions.length}
              </span>
            )}
          </div>
          <div
            className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-line/70"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Questionnaire progress"
          >
            <div
              className="h-full rounded-full bg-teal-800 transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      <div className="space-y-4">
        {humanRequested && canAskForPerson && (
          <p className="flex items-start gap-2 rounded-2xl border border-teal-800/20 bg-mint/70 px-4 py-3 text-[13px] leading-relaxed text-teal-900 animate-fade-in">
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
              This one question helps us put urgent situations first. Automated triage is not a
              clinical assessment, and you can ask for a person at any time.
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
                onClick={() => setPhase('concerns')}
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

        {phase === 'concerns' && (
          <div className="card animate-fade-up p-6 sm:p-8">
            <p className="label">Step 2 · Select all that apply</p>
            <h2 className="mt-2 text-[24px] leading-tight text-teal-950">
              What has been going on lately?
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              You can select more than one option. We will coordinate with the relevant teams so
              you do not have to repeat yourself.
            </p>

            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {CONCERN_OPTIONS.map((option) => {
                const selected = selectedConcerns.includes(option.key)
                return (
                  <button
                    key={option.key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleConcern(option.key)}
                    className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all duration-200 active:scale-[0.99] ${selected
                      ? 'border-teal-800 bg-mint/75 text-teal-950 shadow-soft'
                      : 'border-line bg-white/75 text-ink hover:border-teal-800/35 hover:bg-white'
                      }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${selected
                        ? 'border-teal-800 bg-teal-800 text-white'
                        : 'border-line bg-white text-transparent'
                        }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{option.label}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                        {option.description}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>

            {error && (
              <p
                className="mt-4 flex items-start gap-2 rounded-xl border border-[#E9C0C0] bg-[#FCEFEF] px-3 py-2 text-xs text-[#8C3A3A]"
                role="alert"
              >
                <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {error}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line/80 pt-5">
              <button type="button" onClick={() => setPhase('safety')} className="btn-quiet">
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <button type="button" onClick={continueFromConcerns} className="btn-primary">
                {selectedConcerns.length > 0
                  ? `Continue (${selectedConcerns.length} selected)`
                  : 'Continue'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {phase === 'followup' && currentQuestion && (
          <div className="card animate-fade-up p-6 sm:p-8" key={currentQuestion.id}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-teal-900">
                {currentQuestion.categoryLabel}
              </span>
              <span className="text-xs font-medium text-muted">
                Question {questionIndex + 1} of {questions.length}
              </span>
            </div>

            <h2 className="mt-4 text-[24px] leading-snug text-teal-950">
              {currentQuestion.question}
            </h2>

            {currentQuestion.categoryKey === 'health' && (
              <p className="mt-1.5 text-xs text-muted">
                You do not need to share detailed diagnoses or medical histories.
              </p>
            )}

            <div className="mt-5 flex flex-col gap-2.5">
              {currentQuestion.options.map((option) => {
                const selected = answers[currentQuestion.id] === option
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => selectAnswer(currentQuestion.id, option)}
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-sm font-medium transition-all duration-150 active:scale-[0.99] ${selected
                      ? 'border-teal-800 bg-teal-800 text-white shadow-soft'
                      : 'border-line bg-white/80 text-ink hover:border-teal-800/35 hover:bg-white'
                      }`}
                  >
                    <span>{option}</span>
                    {selected && <Check className="h-4 w-4 shrink-0" />}
                  </button>
                )
              })}
            </div>

            {escalated && (
              <div className="mt-4">
                <UrgentNotice compact />
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line/80 pt-5">
              <button type="button" onClick={prevQuestion} className="btn-quiet">
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <div className="flex items-center gap-2">
                {!currentQuestion.essential && (
                  <button
                    type="button"
                    onClick={skipCurrentQuestion}
                    className="btn-outline h-10 px-4 text-xs"
                  >
                    {skipped.includes(currentQuestion.id) ? 'Skipped' : 'Skip'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={nextQuestion}
                  disabled={currentQuestion.essential && !answers[currentQuestion.id]}
                  className="btn-primary"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'impact' && (
          <form onSubmit={continueFromImpact} className="card animate-fade-up p-6 sm:p-8">
            <p className="label">Step 4 · Overall impact</p>
            <h2 className="mt-2 text-[24px] leading-snug text-teal-950">
              How frequently do these issues affect your everyday life?
            </h2>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {IMPACT_OPTIONS.map((option) => {
                const selected = overallImpact === option
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setOverallImpact(option)
                      setError('')
                    }}
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-all duration-150 active:scale-[0.99] ${selected
                      ? 'border-teal-800 bg-teal-800 text-white shadow-soft'
                      : 'border-line bg-white/80 text-ink hover:border-teal-800/35 hover:bg-white'
                      }`}
                  >
                    <span>{option}</span>
                    {selected && <Check className="h-4 w-4 shrink-0" />}
                  </button>
                )
              })}
            </div>

            <div className="mt-5">
              {!notesOpen ? (
                <button
                  type="button"
                  onClick={() => setNotesOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-800 hover:text-teal-950"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  Add extra details (optional)
                </button>
              ) : (
                <div className="animate-fade-in">
                  <label htmlFor="additional-notes" className="label block">
                    Anything else you want to share (optional)
                  </label>
                  <textarea
                    id="additional-notes"
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    rows={4}
                    maxLength={MAX_DESCRIPTION_LENGTH}
                    placeholder="Add any context you have not covered yet..."
                    className="field mt-2 resize-y leading-relaxed"
                  />
                  <p className="mt-1 text-right text-xs text-muted">
                    {text.length}/{MAX_DESCRIPTION_LENGTH}
                  </p>
                </div>
              )}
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

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line/80 pt-5">
              <button
                type="button"
                onClick={() => {
                  if (questions.length > 0) {
                    setQuestionIndex(questions.length - 1)
                    setPhase('followup')
                  } else {
                    setPhase('concerns')
                  }
                }}
                className="btn-quiet"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <button type="submit" className="btn-primary">
                Review support plan
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}

        {phase === 'review' && plan && (
          <div className="card animate-fade-up overflow-hidden">
            <div className="border-b border-line/80 bg-teal-800 px-6 py-5 text-white sm:px-8">
              <p className="text-[11px] uppercase tracking-[0.16em] text-white/60">
                Coordinated Support Plan
              </p>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-sans text-[22px] font-semibold tracking-[-0.01em]">
                  {plan.referrals.length} recommended{' '}
                  {plan.referrals.length === 1 ? 'department' : 'departments'}
                </h2>
                <PriorityBadge priority={displayPriority} />
              </div>
              <p className="mt-1 text-sm text-white/75">{plan.explanation}</p>
            </div>

            <div className="space-y-5 px-6 py-6 sm:px-8">
              {displayPriority === 'Urgent' && <UrgentNotice compact />}

              <div>
                <p className="label">Selected concerns</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedConcerns.map((key) => (
                    <span
                      key={key}
                      className="rounded-full border border-teal-800/20 bg-mint/70 px-3 py-1 text-xs font-semibold text-teal-950"
                    >
                      {CONCERN_OPTIONS.find((item) => item.key === key)?.label || key}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="label">Department referrals &amp; proposed information</p>
                <div className="mt-2.5 space-y-3">
                  {plan.referrals.map((referral) => (
                    <div
                      key={referral.department}
                      className="rounded-2xl border border-line bg-white/75 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-2 text-sm font-semibold text-teal-950">
                          <Building2 className="h-4 w-4 text-teal-700" />
                          {referral.department}
                        </p>
                        <span className="rounded-full bg-ivory px-2.5 py-0.5 text-[11px] font-medium text-muted">
                          {referral.approvedInfo.concerns.join(' · ')}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-ink/80">
                        {referral.reason}
                      </p>
                      {referral.approvedInfo.answers?.length > 0 && (
                        <ul className="mt-2.5 space-y-1 border-t border-line/60 pt-2.5 text-xs text-muted">
                          {referral.approvedInfo.answers.map((item) => (
                            <li key={item.question}>
                              <span className="text-ink/70">{item.question}</span>{' '}
                              <span className="font-medium text-ink">{item.answer}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <AttachmentPicker
                files={files}
                onChange={handleFilesChange}
                error={fileError}
                onError={setFileError}
                disabled={submitting}
                anonymousMode={anonymousMode}
                departments={plan.referrals.map((ref) => ref.department)}
                filePermissions={filePermissions}
                onPermissionChange={handlePermissionChange}
                privacyAck={privacyAck}
                onPrivacyAckChange={setPrivacyAck}
              />

              {selectedConcerns.includes('mental') && (
                <div className="flex items-start gap-3 rounded-2xl border border-teal-800/15 bg-mint/60 p-4 text-sm text-teal-900">
                  <CircleHelp className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>
                    Counselling Services is staffed by qualified university professionals. You do
                    not need a diagnosis to ask for support, and this page does not assess your
                    mental health.
                  </p>
                </div>
              )}

              {error && (
                <p
                  className="flex items-start gap-2 rounded-xl border border-[#E9C0C0] bg-[#FCEFEF] px-3 py-2 text-xs text-[#8C3A3A]"
                  role="alert"
                >
                  <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {error}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/80 pt-5">
                <button type="button" onClick={() => setPhase('impact')} className="btn-quiet">
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button type="button" onClick={goToConsentReview} className="btn-primary">
                  Review consent &amp; submit
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'consent' && plan && (
          <div className="card animate-fade-up p-6 sm:p-8">
            <p className="label">Consent review</p>
            <h2 className="mt-2 text-[24px] leading-tight text-teal-950">
              Confirm what each department can access
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Review your identity visibility, department referrals, and document permissions before
              submitting.
            </p>

            <div className="mt-5 rounded-2xl border border-line bg-ivory p-4 text-sm">
              <p className="label">Identity visibility</p>
              <p className="mt-1 font-medium text-teal-950">
                {anonymousMode && privacyAck !== 'share_original_with_identity'
                  ? `Anonymous username visible to staff: ${anonymousUsername || '(not set — set one in the top bar)'}`
                  : `Real identity visible to authorised receiving staff: ${user?.name}`}
              </p>
            </div>

            <div className="mt-4 space-y-3">
              {plan.referrals.map((referral) => {
                const approvedFiles = files.filter((_, idx) =>
                  Boolean(filePermissions[idx]?.[referral.department]),
                )
                return (
                  <div
                    key={referral.department}
                    className="rounded-2xl border border-line bg-white/75 p-4"
                  >
                    <p className="text-sm font-semibold text-teal-950">{referral.department}</p>
                    <p className="mt-1 text-xs text-muted">
                      Information shared: {referral.approvedInfo.concerns.join(', ')}
                      {referral.approvedInfo.answers?.length
                        ? ` · ${referral.approvedInfo.answers.length} follow-up answer(s)`
                        : ''}
                      {referral.approvedInfo.overallImpact
                        ? ` · Impact: ${referral.approvedInfo.overallImpact}`
                        : ''}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Approved documents:{' '}
                      <span className="font-medium text-ink">
                        {approvedFiles.length > 0
                          ? approvedFiles.map((f) => f.name).join(', ')
                          : 'None'}
                      </span>
                    </p>
                  </div>
                )
              })}
            </div>

            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-teal-800/20 bg-mint/50 p-4 text-sm text-teal-950">
              <input
                type="checkbox"
                checked={consentConfirmed}
                onChange={(event) => setConsentConfirmed(event.target.checked)}
                className="mt-1 h-4 w-4 rounded border-line text-teal-800 focus:ring-teal-700"
              />
              <span>
                I confirm that the selected departments may receive the information and documents
                listed above.
              </span>
            </label>

            {duplicate && (
              <p className="mt-4 rounded-2xl border border-gold/50 bg-sand/60 px-4 py-3 text-[13px] leading-relaxed text-[#8A6413]">
                You already submitted this request a moment ago as{' '}
                <span className="font-semibold">{duplicate.id}</span>. Track that request instead
                of creating a duplicate.
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line/80 pt-5">
              <button type="button" onClick={() => setPhase('review')} className="btn-quiet">
                <ArrowLeft className="h-4 w-4" />
                Back to plan
              </button>
              <button
                type="button"
                onClick={submitReviewed}
                disabled={!consentConfirmed || submitting || Boolean(duplicate)}
                className="btn-primary"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Submit support plan
              </button>
            </div>
          </div>
        )}

        {phase === 'done' && submitted && (
          <div className="card animate-fade-up overflow-hidden">
            <div className="flex flex-col items-center px-6 py-9 text-center sm:px-10">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-mint text-teal-800">
                <BadgeCheck className="h-8 w-8" strokeWidth={1.6} />
              </span>
              <h2 className="mt-4 text-[28px] leading-tight text-teal-950">
                Support plan submitted
              </h2>
              <p className="mt-2 max-w-[480px] text-sm leading-relaxed text-muted">
                {submitted.priority === 'Urgent'
                  ? 'Your request is marked Urgent and routed to the support team. Get emergency help now if you are in danger.'
                  : `Your coordinated request is now with ${submitted.referrals?.length > 1
                    ? `${submitted.referrals.length} departments`
                    : submitted.department
                  }. Keep the request ID below to track its progress.`}
              </p>

              <div className="mt-5 w-full max-w-[460px] rounded-2xl border border-line bg-ivory px-5 py-4 text-left">
                <p className="label">Request ID</p>
                <p className="mt-1 font-mono text-2xl font-semibold tracking-wide text-teal-900">
                  {submitted.id}
                </p>
                <div className="mt-3 space-y-1 text-xs text-muted">
                  <Row label="Status" value={submitted.status} />
                  <Row
                    label="Identity"
                    value={
                      submitted.anonymousMode && submitted.anonymousUsername
                        ? `Anonymous (${submitted.anonymousUsername})`
                        : user?.name || submitted.ownerName
                    }
                  />
                  <Row label="Priority" value={submitted.priority} />
                  <Row label="Submitted" value={formatDateTime(submitted.createdAt)} />
                </div>
              </div>

              <div className="mt-5 w-full max-w-[540px] rounded-2xl border border-line bg-white/80 p-5 text-left">
                <p className="label">While you wait</p>
                <h3 className="mt-1.5 text-[18px] text-teal-950">
                  Coordinated teams &amp; next steps
                </h3>
                <ul className="mt-3 space-y-2">
                  {getRequestReferrals(submitted).map((ref) => (
                    <li
                      key={ref.department}
                      className="flex items-center justify-between gap-3 rounded-xl border border-line/70 bg-ivory/70 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-teal-950">{ref.department}</p>
                        <p className="text-[11px] text-muted">
                          {ref.assignedStaff
                            ? `Assigned: ${ref.assignedStaff}`
                            : `Team: ${ref.department}`}
                        </p>
                      </div>
                      <span className="rounded-full bg-mint px-2.5 py-0.5 text-[11px] font-semibold text-teal-900">
                        {ref.status}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  Each involved department will review the information approved for them and post
                  updates directly in your Tracking page. No guaranteed response time or fixed
                  appointment date is set automatically.
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line/60 pt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => onNavigate('resources')}
                    className="font-semibold text-teal-800 underline-offset-4 hover:underline"
                  >
                    Browse helpful campus resources
                  </button>
                  <span className="text-[11px] text-[#8C3A3A]">
                    Urgent danger? Contact campus security or local emergency services.
                  </span>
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
          </div>
        )}
      </div>

      {canAskForPerson && (
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted">
            <button
              type="button"
              onClick={() => setHumanRequested(true)}
              disabled={humanRequested}
              className="inline-flex items-center gap-1.5 font-medium text-teal-900 transition-colors hover:text-teal-700 disabled:opacity-60"
            >
              <UserRound className="h-3.5 w-3.5" />
              {humanRequested ? 'Human support requested' : 'Prefer to talk to a person?'}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setPhase('emergency')}
              className="inline-flex items-center gap-1.5 font-medium text-[#8C3A3A] transition-colors hover:text-[#6E2626]"
            >
              <TriangleAlert className="h-3.5 w-3.5" />
              In immediate danger?
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setInfoOpen((open) => !open)}
              aria-expanded={infoOpen}
              className="inline-flex items-center gap-1 font-medium text-muted transition-colors hover:text-teal-900"
            >
              How this works
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${infoOpen ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          {infoOpen && (
            <div className="mt-3 animate-fade-in rounded-2xl border border-line/80 bg-white/75 p-4 text-xs leading-relaxed text-muted">
              <ol className="space-y-1.5">
                <li>1. A short safety check puts urgent situations first.</li>
                <li>2. Select all concerns affecting you — no need to pick just one.</li>
                <li>3. Review the coordinated referrals and choose what each team sees.</li>
                <li>4. Follow each department’s progress in Tracking.</li>
              </ol>
            </div>
          )}
        </div>
      )}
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
