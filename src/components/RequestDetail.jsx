import {
  Building2,
  EyeOff,
  Loader2,
  Lock,
  MessageSquare,
  Paperclip,
  Send,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import AttachmentList from './AttachmentList.jsx'
import { PriorityBadge, StatusBadge, UrgentNotice } from './Badges.jsx'
import { ActivityTimeline, StatusProgress } from './Timeline.jsx'
import { formatDateTime } from '../utils/format.js'
import {
  getApprovedAttachmentsForDepartment,
  getDepartmentDisplayIdentity,
  getLatestStudentUpdate,
  getRequestReferrals,
} from '../utils/requestHelpers.js'
import { REFERRAL_STATUSES, STATUSES } from '../utils/constants.js'

/**
 * Full request record. Students never receive internal notes from this panel:
 * the service returns them, but the student view filters and hides them.
 * Staff views respect anonymous mode and department-level document/info isolation.
 */
export default function RequestDetail({
  request,
  role = 'student',
  staffDepartment = 'All',
  onClose,
  onStatusChange,
  onReferralStatusChange,
  onStudentUpdate,
  onInternalNote,
}) {
  const [updateText, setUpdateText] = useState('')
  const [noteText, setNoteText] = useState('')
  const [busy, setBusy] = useState('')
  const [message, setMessage] = useState('')

  const isStaff = role === 'staff'

  useEffect(() => {
    if (!request) return
    setUpdateText('')
    setNoteText('')
    setMessage('')
  }, [request?.id])

  useEffect(() => {
    if (!request) return undefined
    function handleKey(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [request, onClose])

  if (!request) return null

  const latestUpdate = getLatestStudentUpdate(request)
  const referrals = getRequestReferrals(request)
  const isDeptScoped = isStaff && staffDepartment && staffDepartment !== 'All'
  const activeReferral = isDeptScoped
    ? referrals.find((ref) => ref.department === staffDepartment) || null
    : null
  const isReferralStatusMode = Boolean(
    isDeptScoped && activeReferral && request.referrals?.length > 0 && onReferralStatusChange,
  )
  const displayIdentity = isStaff
    ? getDepartmentDisplayIdentity(request)
    : request.anonymousMode && request.anonymousUsername
      ? `${request.anonymousUsername} (Anonymous)`
      : request.ownerName

  const approvedDocs = isDeptScoped
    ? getApprovedAttachmentsForDepartment(request, staffDepartment)
    : request.attachments || []
  const allowedDocIds = isDeptScoped ? approvedDocs.map((doc) => doc.id) : null
  const deptParam = isDeptScoped ? staffDepartment : ''

  async function changeStatus(status) {
    setBusy(status)
    setMessage('')
    const result = isReferralStatusMode
      ? await onReferralStatusChange?.(request.id, staffDepartment, status)
      : await onStatusChange?.(request.id, status)
    setBusy('')
    if (result !== undefined) setMessage('Status updated. The student can see this change.')
  }

  async function sendUpdate(event) {
    event.preventDefault()
    if (!updateText.trim()) return
    setBusy('update')
    const result = await onStudentUpdate?.(request.id, updateText.trim(), deptParam)
    setBusy('')
    if (result !== undefined) {
      setUpdateText('')
      setMessage('Update sent to the student.')
    }
  }

  async function saveNote(event) {
    event.preventDefault()
    if (!noteText.trim()) return
    setBusy('note')
    const result = await onInternalNote?.(request.id, noteText.trim(), deptParam)
    setBusy('')
    if (result !== undefined) {
      setNoteText('')
      setMessage('Internal note saved. Students cannot see it.')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-teal-950/45 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Request ${request.id}`}
      onClick={onClose}
    >
      <div
        className="flex max-h-[94vh] w-full max-w-4xl animate-fade-up flex-col overflow-hidden rounded-t-[28px] border border-line bg-ivory shadow-lift sm:rounded-[28px]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line/80 bg-ivory/95 px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
              Request details
            </p>
            <h2 className="mt-0.5 font-sans text-lg font-semibold tracking-tight text-teal-950">
              {request.id}
              <span className="ml-2 hidden text-sm font-normal text-muted sm:inline">
                {request.title}
              </span>
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={request.status} />
              <PriorityBadge priority={request.priority} />
              <span className="text-xs text-muted">{formatDateTime(request.createdAt)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-line bg-white p-2 text-muted transition-colors hover:text-teal-900"
            aria-label="Close details"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto">
          <div className="space-y-5 px-5 py-5 sm:px-7 sm:py-6">
            {request.priority === 'Urgent' && <UrgentNotice compact />}

            {isDeptScoped && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-teal-800/20 bg-mint/60 px-4 py-3 text-xs leading-relaxed text-teal-950">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-800" />
                <span>
                  Viewing as <strong>{staffDepartment}</strong>. Only concerns, answers, and
                  documents approved for this department are shown.
                </span>
              </div>
            )}

            {message && (
              <p className="rounded-xl border border-teal-800/20 bg-mint/70 px-3 py-2 text-xs font-medium text-teal-900">
                {message}
              </p>
            )}

            <StatusProgress request={request} />

            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
              <div className="space-y-5">
                <section>
                  <p className="label">Student's concern</p>
                  <p className="mt-2 rounded-2xl border border-line bg-white/80 p-4 text-[14.5px] leading-relaxed text-ink/90">
                    {request.description}
                  </p>
                </section>

                <section className="grid gap-2.5 sm:grid-cols-2">
                  <DetailField
                    label={isDeptScoped ? 'Department concerns' : 'Category'}
                    value={
                      isDeptScoped && activeReferral?.approvedInfo?.concerns?.length
                        ? activeReferral.approvedInfo.concerns.join(', ')
                        : request.category
                    }
                  />
                  <DetailField
                    label="Assigned department"
                    value={
                      isDeptScoped
                        ? staffDepartment
                        : referrals.map((ref) => ref.department).join(', ')
                    }
                  />
                  <DetailField label="Priority" value={request.priority} />
                  <DetailField label="Submitted by" value={displayIdentity} />
                </section>

                {!isDeptScoped && referrals.length > 1 && (
                  <section>
                    <p className="label">Coordinated department referrals</p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {referrals.map((ref) => (
                        <div
                          key={ref.department}
                          className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-white/70 px-3.5 py-2.5 text-xs"
                        >
                          <span className="flex items-center gap-1.5 font-medium text-teal-950">
                            <Building2 className="h-3.5 w-3.5 text-teal-700" />
                            {ref.department}
                          </span>
                          <span className="rounded-full bg-mint px-2.5 py-0.5 text-[11px] font-semibold text-teal-900">
                            {ref.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {request.explanation && !isDeptScoped && (
                  <section className="rounded-2xl border border-line bg-white/60 p-4">
                    <p className="label">Routing explanation</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink/80">{request.explanation}</p>
                    {request.related.length > 0 && (
                      <p className="mt-2 text-xs text-muted">
                        Related team: {request.related.join(', ')}
                      </p>
                    )}
                  </section>
                )}

                {(isDeptScoped ? activeReferral?.approvedInfo?.answers || [] : request.answers)
                  .length > 0 && (
                  <section>
                    <p className="label">
                      {isDeptScoped
                        ? `Answers approved for ${staffDepartment}`
                        : 'Answers to follow-up questions'}
                    </p>
                    <ul className="mt-2 space-y-2">
                      {(isDeptScoped
                        ? activeReferral?.approvedInfo?.answers || []
                        : request.answers
                      ).map((answer) => (
                        <li
                          key={answer.question}
                          className="rounded-2xl border border-line bg-white/60 px-4 py-2.5 text-sm"
                        >
                          <p className="text-xs text-muted">{answer.question}</p>
                          <p className="mt-0.5 font-medium text-ink">{answer.answer}</p>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                <section>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="label flex items-center gap-1.5">
                      <Paperclip className="h-3.5 w-3.5" />
                      {isDeptScoped ? `Documents approved for ${staffDepartment}` : 'Attached documents'}
                    </p>
                    {isDeptScoped && (
                      <span className="text-[11px] text-muted">
                        {approvedDocs.length} approved · unapproved documents hidden
                      </span>
                    )}
                  </div>
                  <div className="mt-2">
                    <AttachmentList
                      requestId={request.id}
                      allowedIds={allowedDocIds}
                      emptyText={
                        isDeptScoped
                          ? `No documents approved for ${staffDepartment}.`
                          : 'No documents attached.'
                      }
                    />
                  </div>
                </section>

                <section>
                  <p className="label">Activity history</p>
                  <div className="mt-2">
                    <ActivityTimeline request={request} staff={isStaff} />
                  </div>
                </section>
              </div>

              <aside className="space-y-4">
                {!isStaff && (
                  <div className="rounded-2xl border border-teal-800/15 bg-mint/60 p-4">
                    <p className="flex items-center gap-2 text-sm font-semibold text-teal-950">
                      <MessageSquare className="h-4 w-4 text-teal-700" />
                      Latest update from the team
                    </p>
                    {latestUpdate ? (
                      <>
                        <p className="mt-2 text-[13px] leading-relaxed text-ink/80">
                          {latestUpdate.text}
                        </p>
                        <p className="mt-1.5 text-[11px] text-muted">
                          {formatDateTime(latestUpdate.at)} · {latestUpdate.by}
                        </p>
                      </>
                    ) : (
                      <p className="mt-2 text-[13px] leading-relaxed text-muted">
                        No team update yet. Status changes appear in the history below.
                      </p>
                    )}
                  </div>
                )}

                {!isStaff && request.status !== 'Resolved' && (
                  <div className="rounded-2xl border border-line bg-white/70 p-4">
                    <p className="text-sm font-semibold text-teal-950">What happens next</p>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                      {request.department} reviews your request. Every status change is saved with
                      its date and time, and you can follow it on the Tracking page.
                    </p>
                  </div>
                )}

                {isStaff && (
                  <>
                    <div className="rounded-2xl border border-line bg-white/70 p-4">
                      <p className="label">
                        {isReferralStatusMode
                          ? `${staffDepartment} referral status`
                          : 'Update status'}
                      </p>
                      <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                        {(isReferralStatusMode ? REFERRAL_STATUSES : STATUSES).map((status) => {
                          const current = isReferralStatusMode
                            ? activeReferral?.status
                            : request.status
                          return (
                            <button
                              key={status}
                              type="button"
                              onClick={() => changeStatus(status)}
                              disabled={busy === status}
                              className={`rounded-xl px-2.5 py-2 text-[11px] font-semibold transition-colors ${
                                current === status
                                  ? 'bg-teal-800 text-white'
                                  : 'border border-line bg-white text-teal-900 hover:border-teal-800/40'
                              }`}
                            >
                              {busy === status ? (
                                <Loader2 className="mx-auto h-3.5 w-3.5 animate-spin" />
                              ) : (
                                status
                              )}
                            </button>
                          )
                        })}
                      </div>
                      <p className="mt-2 text-[11px] leading-relaxed text-muted">
                        Each change is timestamped and visible to the student.
                      </p>
                    </div>

                    <form onSubmit={sendUpdate} className="rounded-2xl border border-line bg-white/70 p-4">
                      <label htmlFor="student-update" className="label">
                        Student-visible update
                      </label>
                      <textarea
                        id="student-update"
                        value={updateText}
                        onChange={(event) => setUpdateText(event.target.value)}
                        rows={3}
                        placeholder="Explain the next step to the student..."
                        className="field mt-2 resize-y text-sm"
                      />
                      <button
                        type="submit"
                        disabled={!updateText.trim() || busy === 'update'}
                        className="btn-primary mt-2 h-9 w-full justify-center text-xs"
                      >
                        {busy === 'update' ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        Send update
                      </button>
                    </form>

                    <form onSubmit={saveNote} className="rounded-2xl border border-dashed border-[#D9CDB4] bg-[#FBF6E9] p-4">
                      <label htmlFor="internal-note" className="label flex items-center gap-1.5">
                        <Lock className="h-3.5 w-3.5" />
                        Internal staff note
                      </label>
                      <textarea
                        id="internal-note"
                        value={noteText}
                        onChange={(event) => setNoteText(event.target.value)}
                        rows={3}
                        placeholder="Only staff can read this note..."
                        className="field mt-2 resize-y text-sm"
                      />
                      <button
                        type="submit"
                        disabled={!noteText.trim() || busy === 'note'}
                        className="btn-quiet mt-2 h-9 w-full justify-center text-xs"
                      >
                        {busy === 'note' ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Lock className="h-3.5 w-3.5" />
                        )}
                        Save internal note
                      </button>
                      <p className="mt-2 text-[11px] leading-relaxed text-muted">
                        Internal notes never appear in the student interface.
                      </p>
                    </form>
                  </>
                )}

                <div className="rounded-2xl border border-line bg-white/60 p-4">
                  <p className="label flex items-center gap-1.5">
                    {request.anonymousMode ? (
                      <EyeOff className="h-3.5 w-3.5 text-teal-800" />
                    ) : (
                      <UserRound className="h-3.5 w-3.5" />
                    )}
                    Student
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-ink">{displayIdentity}</p>
                  {(!isStaff || !request.anonymousMode) && (
                    <p className="mt-0.5 text-[11px] text-muted">{request.ownerId}</p>
                  )}
                  <p className="mt-2.5 text-[11px] leading-relaxed text-muted">
                    {isStaff && request.anonymousMode
                      ? 'Anonymous Support Mode is active. The student’s real name, email, and ID are hidden from department staff.'
                      : 'Requests are linked to this account. Other students cannot open this record.'}
                  </p>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function DetailField({ label, value }) {
  return (
    <div className="rounded-2xl border border-line bg-white/60 px-4 py-2.5">
      <p className="label">{label}</p>
      <p className="mt-1 text-sm font-medium text-ink">{value}</p>
    </div>
  )
}
