/**
 * Campus Connect — central storage service.
 *
 * Every screen calls these functions. No component talks to IndexedDB or
 * LocalStorage directly. Requests and attachments live in IndexedDB; the
 * session and small preferences live in LocalStorage (accounts.js).
 */

import { readAll, readOne, readByIndex, writeOne, writeMany, removeOne, clearStores } from './db.js'
import { clearLocalSettings } from './accounts.js'
import { REFERRAL_STATUSES, STATUSES, requestTitle } from '../utils/constants.js'
import { deriveOverallStatus } from '../utils/requestHelpers.js'

const LEGACY_REQUESTS_KEY = 'campus-connect.requests.v1'

let initialised = false

function uid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function nowIso() {
  return new Date().toISOString()
}

function createRequestId(existing = []) {
  const taken = new Set(existing.map((request) => request.id))
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  for (let attempt = 0; attempt < 40; attempt += 1) {
    let code = ''
    for (let i = 0; i < 6; i += 1) {
      code += alphabet[Math.floor(Math.random() * alphabet.length)]
    }
    const id = `CC-${code}`
    if (!taken.has(id)) return id
  }
  return `CC-${Date.now().toString(36).toUpperCase()}`
}

function normaliseStatus(value) {
  if (value === 'Pending') return 'Submitted'
  return STATUSES.includes(value) ? value : 'Submitted'
}

function normaliseHistoryEntry(entry) {
  if (!entry || typeof entry !== 'object') return null
  return {
    id: entry.id || uid(),
    at: entry.at || nowIso(),
    type: entry.type || 'status',
    status: entry.status ? normaliseStatus(entry.status) : undefined,
    referralStatus: entry.referralStatus || undefined,
    department: entry.department || undefined,
    text: typeof entry.text === 'string' ? entry.text : '',
    by: entry.by || 'Campus Connect',
    internal: Boolean(entry.internal),
  }
}

function normaliseReferral(referral, createdAt) {
  if (!referral || typeof referral !== 'object') return null
  const status = REFERRAL_STATUSES.includes(referral.status) ? referral.status : 'Received'
  return {
    department: referral.department || 'Student Support Centre',
    concernKeys: Array.isArray(referral.concernKeys) ? referral.concernKeys : [],
    reason: typeof referral.reason === 'string' ? referral.reason : '',
    approvedInfo:
      referral.approvedInfo && typeof referral.approvedInfo === 'object'
        ? referral.approvedInfo
        : { concerns: [], answers: [], description: '', overallImpact: '' },
    approvedDocumentIds: Array.isArray(referral.approvedDocumentIds)
      ? referral.approvedDocumentIds
      : [],
    consentGranted: referral.consentGranted !== false,
    status,
    assignedStaff: typeof referral.assignedStaff === 'string' ? referral.assignedStaff : '',
    updatedAt: referral.updatedAt || createdAt,
  }
}

/** Make any stored or migrated record safe for the current screens. */
function normaliseRequest(raw) {
  const createdAt = raw.createdAt || nowIso()
  const status = normaliseStatus(raw.status)
  const anonymousMode = Boolean(raw.anonymousMode)
  const anonymousUsername =
    typeof raw.anonymousUsername === 'string' ? raw.anonymousUsername.trim() : ''
  const history = Array.isArray(raw.history)
    ? raw.history.map(normaliseHistoryEntry).filter(Boolean)
    : []

  if (history.length === 0) {
    history.push({
      id: uid(),
      at: createdAt,
      type: 'created',
      status: 'Submitted',
      text: 'Request submitted and routed to the recommended department.',
      by: anonymousMode && anonymousUsername ? anonymousUsername : raw.ownerName || 'Student',
      internal: false,
    })
    if (status !== 'Submitted') {
      history.push({
        id: uid(),
        at: raw.statusUpdatedAt || createdAt,
        type: 'status',
        status,
        text: `Status changed to ${status}.`,
        by: 'Student Support Team',
        internal: false,
      })
    }
  }

  const referrals = Array.isArray(raw.referrals)
    ? raw.referrals.map((item) => normaliseReferral(item, createdAt)).filter(Boolean)
    : []

  const documentPermissions =
    raw.documentPermissions && typeof raw.documentPermissions === 'object'
      ? raw.documentPermissions
      : {}

  return {
    id: raw.id,
    ownerId: raw.ownerId || 'student-shanmukeswara',
    ownerName: raw.ownerName || 'Shanmukeswara Reddy',
    anonymousMode,
    anonymousUsername,
    title: raw.title || requestTitle(raw.category || 'Support'),
    description: raw.description || '',
    answers: Array.isArray(raw.answers) ? raw.answers : [],
    selectedConcerns: Array.isArray(raw.selectedConcerns) ? raw.selectedConcerns : [],
    categoryAnswers:
      raw.categoryAnswers && typeof raw.categoryAnswers === 'object' ? raw.categoryAnswers : {},
    overallImpact: typeof raw.overallImpact === 'string' ? raw.overallImpact : '',
    category: raw.category || 'General Student Support',
    categoryKey: raw.categoryKey || 'general',
    priority: ['Normal', 'High', 'Urgent'].includes(raw.priority) ? raw.priority : 'Normal',
    department: raw.department || 'Student Support Centre',
    related: Array.isArray(raw.related) ? raw.related : [],
    referrals,
    documentPermissions,
    explanation: typeof raw.explanation === 'string' ? raw.explanation : '',
    humanRequested: Boolean(raw.humanRequested),
    escalated: Boolean(raw.escalated),
    status,
    createdAt,
    updatedAt: raw.updatedAt || raw.statusUpdatedAt || createdAt,
    history,
    attachments: Array.isArray(raw.attachments) ? raw.attachments : [],
  }
}

/** Import the earlier LocalStorage requests once, without losing any data. */
async function migrateLegacyRequests() {
  let marker = null
  try {
    marker = await readOne('meta', 'legacyImport')
  } catch {
    return
  }
  if (marker) return

  let legacy = []
  try {
    const raw = window.localStorage.getItem(LEGACY_REQUESTS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) legacy = parsed
    }
  } catch {
    legacy = []
  }

  const existing = await readAll('requests')
  const taken = new Set(existing.map((request) => request.id))
  const migrated = legacy
    .filter((item) => item && typeof item.id === 'string' && typeof item.description === 'string')
    .filter((item) => !taken.has(item.id))
    .map((item) => normaliseRequest(item))

  if (migrated.length > 0) await writeMany('requests', migrated)
  await writeOne('meta', { key: 'legacyImport', at: nowIso(), count: migrated.length })
}

export async function initialiseStore() {
  if (initialised) return
  await migrateLegacyRequests()
  initialised = true
}

export async function listRequests() {
  await initialiseStore()
  const rows = await readAll('requests')
  return rows
    .map(normaliseRequest)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export async function listRequestsForOwner(ownerId) {
  const all = await listRequests()
  return all.filter((request) => request.ownerId === ownerId)
}

export async function getRequest(id) {
  await initialiseStore()
  const raw = await readOne('requests', id)
  return raw ? normaliseRequest(raw) : null
}

export async function findRecentDuplicate(ownerId, description) {
  const list = await listRequests()
  const key = String(description || '').trim().toLowerCase()
  if (!key) return null
  return (
    list.find(
      (request) =>
        request.ownerId === ownerId &&
        request.description.trim().toLowerCase() === key &&
        Date.now() - new Date(request.createdAt).getTime() < 120000,
    ) || null
  )
}

export async function createRequest({
  owner,
  description,
  answers = [],
  result,
  humanRequested = false,
  anonymousMode = false,
  anonymousUsername = '',
  selectedConcerns = [],
  categoryAnswers = {},
  overallImpact = '',
  referrals = [],
  documentPermissions = {},
}) {
  await initialiseStore()
  const existing = await readAll('requests')
  const createdAt = nowIso()
  const actorLabel =
    anonymousMode && anonymousUsername ? anonymousUsername.trim() : owner.name
  const normalisedReferrals = Array.isArray(referrals)
    ? referrals.map((item) => normaliseReferral(item, createdAt)).filter(Boolean)
    : []

  const request = {
    id: createRequestId(existing),
    ownerId: owner.id,
    ownerName: owner.name,
    anonymousMode: Boolean(anonymousMode),
    anonymousUsername: anonymousMode ? String(anonymousUsername || '').trim() : '',
    title: result.title || requestTitle(result.categoryLabel),
    description: String(description || '').trim(),
    answers,
    selectedConcerns,
    categoryAnswers,
    overallImpact,
    category: result.categoryLabel,
    categoryKey: result.categoryKey,
    priority: result.priority,
    department: result.department,
    related: result.related || [],
    referrals: normalisedReferrals,
    documentPermissions,
    explanation: result.explanation || '',
    humanRequested: Boolean(humanRequested),
    escalated: Boolean(result.escalated),
    status: 'Submitted',
    createdAt,
    updatedAt: createdAt,
    history: [
      {
        id: uid(),
        at: createdAt,
        type: 'created',
        status: 'Submitted',
        text: humanRequested
          ? 'Request submitted. The student asked for human assistance.'
          : normalisedReferrals.length > 1
            ? `Coordinated support plan submitted across ${normalisedReferrals.length} departments.`
            : 'Request submitted and routed to the recommended department.',
        by: actorLabel,
        internal: false,
      },
    ],
    attachments: [],
  }

  await writeOne('requests', request)
  return normaliseRequest(request)
}

/**
 * Check if an anonymous username is already used by another account or request
 * in local prototype storage.
 */
export async function isAnonymousUsernameTaken(username, currentOwnerId = '') {
  const candidate = String(username || '').trim().toLowerCase()
  if (!candidate) return false
  const all = await listRequests()
  return all.some(
    (request) =>
      request.anonymousUsername &&
      request.anonymousUsername.trim().toLowerCase() === candidate &&
      request.ownerId !== currentOwnerId,
  )
}

async function patchRequest(id, patcher) {
  await initialiseStore()
  const current = await getRequest(id)
  if (!current) return null
  const next = patcher(current)
  await writeOne('requests', next)
  return normaliseRequest(next)
}

function sortHistory(history) {
  return [...history].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
}

export async function updateStatus(id, status, actor = 'Student Support Team', note = '') {
  if (!STATUSES.includes(status)) return null
  return patchRequest(id, (request) => {
    if (request.status === status && !note) return request
    const at = nowIso()
    return {
      ...request,
      status,
      updatedAt: at,
      history: sortHistory([
        ...request.history,
        {
          id: uid(),
          at,
          type: 'status',
          status,
          text: note || `Status changed to ${status}.`,
          by: actor,
          internal: false,
        },
      ]),
    }
  })
}

export async function updateReferralStatus(
  id,
  department,
  referralStatus,
  actor = 'Student Support Team',
  note = '',
) {
  if (!REFERRAL_STATUSES.includes(referralStatus)) return null
  return patchRequest(id, (request) => {
    const at = nowIso()
    const referrals = (request.referrals || []).map((ref) =>
      ref.department === department
        ? { ...ref, status: referralStatus, updatedAt: at }
        : ref,
    )
    const overallStatus = referrals.length ? deriveOverallStatus(referrals) : request.status
    return {
      ...request,
      status: overallStatus,
      referrals,
      updatedAt: at,
      history: sortHistory([
        ...request.history,
        {
          id: uid(),
          at,
          type: 'status',
          status: overallStatus,
          referralStatus,
          department,
          text: note || `${department} updated status to ${referralStatus}.`,
          by: actor,
          internal: false,
        },
      ]),
    }
  })
}

export async function addStudentUpdate(id, text, actor = 'Student Support Team', department = '') {
  const message = String(text || '').trim()
  if (!message) return null
  return patchRequest(id, (request) => {
    const at = nowIso()
    return {
      ...request,
      updatedAt: at,
      history: sortHistory([
        ...request.history,
        {
          id: uid(),
          at,
          type: 'update',
          department: department || undefined,
          text: message,
          by: actor,
          internal: false,
        },
      ]),
    }
  })
}

export async function addInternalNote(id, text, actor = 'Support Coordinator', department = '') {
  const message = String(text || '').trim()
  if (!message) return null
  return patchRequest(id, (request) => {
    const at = nowIso()
    return {
      ...request,
      updatedAt: at,
      history: sortHistory([
        ...request.history,
        {
          id: uid(),
          at,
          type: 'note',
          department: department || undefined,
          text: message,
          by: actor,
          internal: true,
        },
      ]),
    }
  })
}

export async function addAttachments(requestId, files, permissionsByIndex = []) {
  const list = Array.from(files || [])
  if (!list.length) return null
  const createdAt = nowIso()
  const records = list.map((file) => ({
    id: uid(),
    requestId,
    name: file.name,
    type: file.type || 'application/octet-stream',
    size: file.size,
    createdAt,
    blob: file,
  }))

  await writeMany('attachments', records)

  return patchRequest(requestId, (request) => {
    const metadata = records.map(({ blob, ...rest }) => rest)
    const nextDocPerms = { ...(request.documentPermissions || {}) }

    records.forEach((record, index) => {
      const perms = permissionsByIndex[index]
      if (perms && typeof perms === 'object') {
        nextDocPerms[record.id] = { ...perms }
      }
    })

    const nextReferrals = (request.referrals || []).map((ref) => {
      const approvedIds = new Set(ref.approvedDocumentIds || [])
      records.forEach((record, index) => {
        if (permissionsByIndex[index]?.[ref.department]) {
          approvedIds.add(record.id)
        }
      })
      return { ...ref, approvedDocumentIds: Array.from(approvedIds) }
    })

    const actorLabel =
      request.anonymousMode && request.anonymousUsername
        ? request.anonymousUsername
        : request.ownerName

    return {
      ...request,
      updatedAt: createdAt,
      attachments: [...request.attachments, ...metadata],
      documentPermissions: nextDocPerms,
      referrals: nextReferrals,
      history: sortHistory([
        ...request.history,
        {
          id: uid(),
          at: createdAt,
          type: 'attachment',
          text: `${records.length} document${records.length === 1 ? '' : 's'} attached to this request.`,
          by: actorLabel,
          internal: false,
        },
      ]),
    }
  })
}

export async function listAttachments(requestId) {
  try {
    return await readByIndex('attachments', 'requestId', requestId)
  } catch {
    return []
  }
}

export async function removeAttachment(attachmentId, requestId) {
  await removeOne('attachments', attachmentId)
  return patchRequest(requestId, (request) => ({
    ...request,
    attachments: request.attachments.filter((item) => item.id !== attachmentId),
  }))
}

/** Remove every request, attachment and browser setting for this app. */
export async function clearAllData() {
  await clearStores()
  clearLocalSettings()
  initialised = false
}
