/**
 * Local accounts and small browser settings.
 *
 * These accounts exist only in this browser. The password check is a plain
 * string comparison for presentation purposes; it is not production-grade
 * authentication and browser storage is not encrypted.
 */

const SESSION_KEY = 'campus-connect.session.v1'
const PREFERENCES_KEY = 'campus-connect.preferences.v1'
const SEEN_KEY = 'campus-connect.notifications-seen.v1'

export const ACCOUNTS = [
  {
    id: 'student-shanmukeswara',
    role: 'student',
    name: 'Shanmukeswara Reddy',
    subtitle: 'Undergraduate student',
    username: 'shanmukeswara',
    password: 'campus123',
    initials: 'SR',
  },
  {
    id: 'staff-support',
    role: 'staff',
    name: 'Support Coordinator',
    subtitle: 'Student Support Team',
    username: 'support',
    password: 'campus123',
    initials: 'SC',
  },
]

function safeGet(key) {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function safeSet(key, value) {
  try {
    window.localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function authenticate(username, password, role) {
  const handle = String(username || '').trim().toLowerCase()
  const secret = String(password || '')
  return (
    ACCOUNTS.find(
      (account) =>
        account.username === handle && account.password === secret && account.role === role,
    ) || null
  )
}

export function getSession() {
  const raw = safeGet(SESSION_KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    const account = ACCOUNTS.find((item) => item.id === parsed.id)
    if (!account) return null
    return { ...account, since: parsed.since || new Date().toISOString() }
  } catch {
    return null
  }
}

export function startSession(account) {
  const session = {
    id: account.id,
    since: new Date().toISOString(),
  }
  safeSet(SESSION_KEY, JSON.stringify(session))
  const seen = getLastSeen(account.id)
  if (!seen) markNotificationsSeen(account.id)
  return { ...account, since: session.since }
}

export function endSession() {
  try {
    window.localStorage.removeItem(SESSION_KEY)
  } catch {
    /* storage unavailable */
  }
}

const DEFAULT_PREFERENCES = {
  statusUpdates: true,
  staffUpdates: true,
  showBadge: true,
  anonymousMode: false,
  anonymousUsername: '',
}

/**
 * Validate an anonymous username for the prototype.
 * Warns against real name, email, phone numbers, or invalid characters.
 */
export function validateAnonymousUsername(username, account) {
  const value = String(username || '').trim()
  if (!value) {
    return { ok: false, error: 'Choose an anonymous username (for example, bluebird27).' }
  }
  if (value.includes('@')) {
    return {
      ok: false,
      error: 'Do not use an email address. Choose a pseudonym like bluebird27.',
    }
  }
  if (/\d{7,}/.test(value)) {
    return {
      ok: false,
      error: 'Do not use a phone number or student ID.',
    }
  }
  if (!/^[a-zA-Z0-9_-]{3,24}$/.test(value)) {
    return {
      ok: false,
      error: 'Use 3–24 letters, numbers, hyphens, or underscores only (no spaces).',
    }
  }
  const lower = value.toLowerCase()
  const nameTokens = String(account?.name || '')
    .toLowerCase()
    .split(/\s+/)
    .filter((token) => token.length >= 3)
  if (
    (account?.username && lower === account.username.toLowerCase()) ||
    nameTokens.some((token) => lower.includes(token))
  ) {
    return {
      ok: false,
      error: 'Avoid using your real name or account username.',
    }
  }
  const takenAccount = ACCOUNTS.some((item) => item.username.toLowerCase() === lower)
  if (takenAccount) {
    return { ok: false, error: 'That username is already taken.' }
  }
  return { ok: true, value }
}

export function getPreferences(userId) {
  const raw = safeGet(PREFERENCES_KEY)
  if (!raw) return { ...DEFAULT_PREFERENCES }
  try {
    const parsed = JSON.parse(raw)
    return { ...DEFAULT_PREFERENCES, ...(parsed[userId] || {}) }
  } catch {
    return { ...DEFAULT_PREFERENCES }
  }
}

export function savePreferences(userId, preferences) {
  const raw = safeGet(PREFERENCES_KEY)
  let all = {}
  if (raw) {
    try {
      all = JSON.parse(raw) || {}
    } catch {
      all = {}
    }
  }
  all[userId] = { ...DEFAULT_PREFERENCES, ...preferences }
  safeSet(PREFERENCES_KEY, JSON.stringify(all))
  return all[userId]
}

export function getLastSeen(userId) {
  const raw = safeGet(SEEN_KEY)
  if (!raw) return 0
  try {
    const parsed = JSON.parse(raw)
    return Number(parsed[userId]) || 0
  } catch {
    return 0
  }
}

export function markNotificationsSeen(userId) {
  const raw = safeGet(SEEN_KEY)
  let all = {}
  if (raw) {
    try {
      all = JSON.parse(raw) || {}
    } catch {
      all = {}
    }
  }
  const now = Date.now()
  all[userId] = now
  safeSet(SEEN_KEY, JSON.stringify(all))
  return now
}

/** Remove every Campus Connect key from LocalStorage. Used by "clear data". */
export function clearLocalSettings() {
  try {
    Object.keys(window.localStorage)
      .filter((key) => key.startsWith('campus-connect'))
      .forEach((key) => window.localStorage.removeItem(key))
  } catch {
    /* storage unavailable */
  }
}
