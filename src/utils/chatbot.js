/**
 * Campus Connect — local support chatbot engine.
 *
 * Runs entirely in the browser with no external API calls. Combines:
 *  - Emergency & safety detection (triage.js)
 *  - Keyword concern routing (classify.js)
 *  - Campus department directory & FAQs (campusKnowledge.js)
 *  - Live lookup against the signed-in user's saved requests
 */

import { DEPARTMENT_DIRECTORY, FAQS } from '../data/campusKnowledge.js'
import { classifyConcern } from './classify.js'
import { STATUS_HINTS } from './constants.js'
import { formatDateTime } from './format.js'
import { getLatestStudentUpdate, getStatusCounts } from './requestHelpers.js'
import { countTerm, normalizeText } from './textMatch.js'
import { isEmergencyText } from './triage.js'

const GREETING_TERMS = ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening']
const THANKS_TERMS = ['thanks', 'thank you', 'appreciate', 'helpful']
const HELP_TERMS = ['help', 'what can you do', 'how do you work', 'menu', 'options']
const HUMAN_TERMS = [
  'talk to a person',
  'speak to a person',
  'real person',
  'human support',
  'talk to someone',
  'speak to someone',
  'contact staff',
  'ask for a person',
]
const REQUEST_SUMMARY_TERMS = [
  'my requests',
  'my request',
  'open requests',
  'pending requests',
  'request status',
  'recent requests',
  'latest update',
  'recent updates',
  'status of my',
  'all requests',
  'urgent requests',
  'queue',
  'summary',
]
const DIRECTORY_TERMS = [
  'all departments',
  'list departments',
  'which departments',
  'department list',
  'support directory',
  'support teams',
  'departments',
]

function findDepartmentByName(normalized) {
  let matched = null
  let bestLength = 0

  DEPARTMENT_DIRECTORY.forEach((department) => {
    const candidates = [department.name.toLowerCase(), ...(department.aliases || [])]
    candidates.forEach((alias) => {
      if (countTerm(normalized, alias) > 0 && alias.length > bestLength) {
        matched = department
        bestLength = alias.length
      }
    })
  })

  return matched
}

function findBestFaq(normalized) {
  let best = null
  let bestScore = 0

  FAQS.forEach((faq) => {
    let score = 0
    ;(faq.keywords || []).forEach((keyword) => {
      if (countTerm(normalized, keyword) > 0) score += keyword.includes(' ') ? 3 : 2
    })
    if (score > bestScore) {
      best = faq
      bestScore = score
    }
  })

  return bestScore >= 2 ? best : null
}

function extractRequestId(raw) {
  const match = String(raw || '').match(/\b(CC-[A-Z0-9]{4,})\b/i)
  return match ? match[1].toUpperCase() : null
}

function buildRequestLookupReply(requestId, requests, isStaff) {
  const match = requests.find((item) => item.id.toUpperCase() === requestId)

  if (!match) {
    const sampleIds = requests.slice(0, 3).map((item) => `Check ${item.id}`)
    return {
      text:
        requests.length > 0
          ? `I could not find ${requestId} in your saved requests. Check the ID spelling or pick one of your recent requests below.`
          : `I could not find ${requestId} because there are no saved requests in this workspace yet.`,
      suggestions: sampleIds.length > 0 ? sampleIds : ['How do I submit a request?', 'List all departments'],
    }
  }

  const update = getLatestStudentUpdate(match)
  const actions = [{ label: `Open ${match.id}`, kind: 'openRequest', payload: match }]
  if (!isStaff) {
    actions.push({ label: 'Track progress', kind: 'trackRequest', payload: match })
  }

  return {
    text: update
      ? `Here is the latest status for ${match.id}. The support team also posted a student-visible update.`
      : `Here is the current record for ${match.id}. ${STATUS_HINTS[match.status] || ''}`,
    card: {
      eyebrow: 'Request lookup',
      title: `${match.id} · ${match.status}`,
      subtitle: `${match.category} · ${match.department}`,
      details: [
        { label: 'Priority', value: match.priority },
        { label: 'Submitted', value: formatDateTime(match.createdAt) },
        { label: 'Last updated', value: formatDateTime(match.updatedAt) },
        ...(update ? [{ label: `Latest update (${update.by})`, value: update.text }] : []),
      ],
    },
    actions,
    suggestions: isStaff
      ? ['Show urgent requests', 'Queue summary']
      : ['Show my requests', 'How do attachments work?'],
  }
}

function buildRequestSummaryReply(requests, isStaff) {
  const counts = getStatusCounts(requests)

  if (counts.total === 0) {
    return {
      text: isStaff
        ? 'There are currently no student requests in this browser workspace.'
        : 'You have not submitted any support requests yet. Tell me what you need help with and I can route it for you.',
      actions: isStaff ? [] : [{ label: 'Open Get Support', kind: 'assistant', payload: '' }],
      suggestions: ['List all departments', 'How do I submit a request?'],
    }
  }

  const openCount = counts.pending + counts.inProgress
  const topRequests = requests.slice(0, 3)

  return {
    text: isStaff
      ? `There are ${counts.total} total requests (${openCount} open, ${counts.urgent} urgent, ${counts.high} high priority).`
      : `You have ${counts.total} request${counts.total === 1 ? '' : 's'} on record, with ${openCount} still open.`,
    card: {
      eyebrow: isStaff ? 'Queue summary' : 'Your requests',
      title: `${openCount} open · ${counts.resolved} resolved`,
      details: [
        { label: 'Submitted (Pending)', value: String(counts.pending) },
        { label: 'Reviewed / In Progress', value: String(counts.inProgress) },
        ...(isStaff ? [{ label: 'Urgent / High', value: `${counts.urgent} urgent · ${counts.high} high` }] : []),
      ],
      bullets: topRequests.map(
        (item) => `${item.id} — ${item.status} · ${item.department} (${item.priority})`,
      ),
    },
    actions: topRequests.map((item) => ({
      label: `Open ${item.id}`,
      kind: 'openRequest',
      payload: item,
    })),
    suggestions: topRequests.map((item) => `Check ${item.id}`),
  }
}

function buildDepartmentReply(department, isStaff) {
  return {
    text: `${department.name} handles ${department.role.charAt(0).toLowerCase()}${department.role.slice(1)}`,
    card: {
      eyebrow: 'Support department',
      title: department.name,
      subtitle: department.role,
      bullets: department.tips ? [department.tips] : [],
    },
    actions: isStaff
      ? [{ label: 'Go to Requests', kind: 'navigate', payload: 'staff' }]
      : [
          {
            label: `Request help from ${department.name}`,
            kind: 'assistant',
            payload: `I need help from ${department.name}.`,
          },
          { label: 'Browse Resources', kind: 'navigate', payload: 'resources' },
        ],
    suggestions: ['List all departments', 'How do I submit a request?'],
  }
}

function buildConcernReply(message, classification, isStaff) {
  const deptInfo = DEPARTMENT_DIRECTORY.find((item) => item.name === classification.department)
  const actions = isStaff
    ? [{ label: 'Open Staff workspace', kind: 'navigate', payload: 'staff' }]
    : [
        {
          label: 'Continue in Get Support',
          kind: 'assistant',
          payload: message.trim(),
        },
        { label: 'Browse Resources', kind: 'navigate', payload: 'resources' },
      ]

  return {
    text: `Based on what you shared, ${classification.department} looks like the best fit (${classification.categoryLabel}, ${classification.priority} priority).`,
    card: {
      eyebrow: 'Recommended routing',
      title: classification.department,
      subtitle: `${classification.categoryLabel} · Priority: ${classification.priority}`,
      details: [
        { label: 'Why this team', value: classification.explanation },
        ...(classification.related.length > 0
          ? [{ label: 'Related team', value: classification.related.join(', ') }]
          : []),
      ],
      bullets: deptInfo?.tips ? [deptInfo.tips] : [],
    },
    actions,
    suggestions: isStaff
      ? ['Queue summary', 'List all departments']
      : ['Can I attach documents?', 'Ask for a person', 'Show my requests'],
  }
}

/** Generate the initial welcome message tailored to the signed-in user. */
export function createWelcomeMessage(user, requests = []) {
  const isStaff = user?.role === 'staff'
  const counts = getStatusCounts(requests)

  if (isStaff) {
    return {
      id: 'welcome',
      sender: 'bot',
      at: new Date().toISOString(),
      text: `Hello ${user?.name || 'Coordinator'}. I am the Campus Connect assistant. I can summarize the ${counts.total} request${counts.total === 1 ? '' : 's'} in the queue, look up any request ID, or explain the 12 support departments.`,
      suggestions: [
        'Queue summary',
        ...(counts.urgent > 0 ? ['Show urgent requests'] : []),
        'List all departments',
        'How does privacy work?',
      ],
    }
  }

  return {
    id: 'welcome',
    sender: 'bot',
    at: new Date().toISOString(),
    text: `Hello ${user?.name || 'there'}. Tell me what is happening in your own words, ask about any support department, or enter a request ID (like CC-XXXXXX) to check its status.`,
    suggestions: [
      "I can't pay my semester fees",
      'I feel stressed about my studies',
      'Show my requests',
      'List all departments',
    ],
  }
}

/**
 * Produce a local, deterministic Campus Connect chatbot reply for a user message.
 */
export function generateChatReply({ message, user, requests = [] }) {
  const trimmed = String(message || '').trim()
  const isStaff = user?.role === 'staff'

  if (!trimmed) {
    return {
      text: 'Write a question, concern, or request ID (for example CC-XXXXXX) and I will help you.',
      suggestions: ['Show my requests', 'List all departments'],
    }
  }

  // 1. Immediate safety check always takes precedence.
  if (isEmergencyText(trimmed)) {
    return {
      tone: 'urgent',
      text: 'If you or someone else is in immediate danger, contact your local emergency number or campus security right now and go to the nearest staffed reception. Do not wait for a written request to be reviewed.',
      card: {
        eyebrow: 'Immediate safety notice',
        title: 'Get emergency help first',
        bullets: [
          'Call your local emergency number or campus security immediately.',
          'Go to the nearest staffed reception and ask someone to stay with you.',
          'Campus Connect cannot contact emergency services on your behalf.',
        ],
      },
      actions: isStaff
        ? [{ label: 'View Staff queue', kind: 'navigate', payload: 'staff' }]
        : [{ label: 'Create urgent request', kind: 'assistant', payload: trimmed }],
    }
  }

  const normalized = normalizeText(trimmed)

  // 2. Request ID lookup (e.g. CC-A1B2C3).
  const requestId = extractRequestId(trimmed)
  if (requestId) {
    return buildRequestLookupReply(requestId, requests, isStaff)
  }

  // 3. Urgent requests filter for staff or request summary.
  if (isStaff && countTerm(normalized, 'urgent') > 0 && countTerm(normalized, 'priority') === 0) {
    const urgentList = requests.filter((item) => item.priority === 'Urgent')
    if (urgentList.length === 0) {
      return {
        text: 'There are no Urgent requests in the queue right now.',
        suggestions: ['Queue summary', 'List all departments'],
      }
    }
    return {
      tone: 'urgent',
      text: `There ${urgentList.length === 1 ? 'is 1 Urgent request' : `are ${urgentList.length} Urgent requests`} waiting for attention.`,
      card: {
        eyebrow: 'Urgent queue',
        title: `${urgentList.length} urgent case${urgentList.length === 1 ? '' : 's'}`,
        bullets: urgentList
          .slice(0, 4)
          .map((item) => `${item.id} — ${item.ownerName} · ${item.department} (${item.status})`),
      },
      actions: urgentList.slice(0, 3).map((item) => ({
        label: `Open ${item.id}`,
        kind: 'openRequest',
        payload: item,
      })),
    }
  }

  // 4. Live request summary.
  if (REQUEST_SUMMARY_TERMS.some((term) => countTerm(normalized, term) > 0)) {
    return buildRequestSummaryReply(requests, isStaff)
  }

  // 5. Requesting to speak to a person.
  if (HUMAN_TERMS.some((term) => countTerm(normalized, term) > 0)) {
    return {
      text: 'You can ask for human support at any point in Get Support. Doing so marks your request for prompt review so a member of the team can contact you.',
      actions: isStaff
        ? [{ label: 'Open Staff queue', kind: 'navigate', payload: 'staff' }]
        : [{ label: 'Open Get Support', kind: 'assistant', payload: '' }],
      suggestions: ['Who can see my request?', 'Show my requests'],
    }
  }

  // 6. Full 12-department directory listing.
  if (DIRECTORY_TERMS.some((term) => countTerm(normalized, term) > 0)) {
    return {
      text: `Campus Connect routes concerns to ${DEPARTMENT_DIRECTORY.length} university support teams. Ask about any team or describe your situation to get matched.`,
      card: {
        eyebrow: 'Support directory',
        title: `${DEPARTMENT_DIRECTORY.length} campus support departments`,
        bullets: DEPARTMENT_DIRECTORY.map((dept) => `${dept.name} — ${dept.role}`),
      },
      actions: isStaff ? [] : [{ label: 'Open Resources', kind: 'navigate', payload: 'resources' }],
      suggestions: ['Tell me about Examination Cell', 'I need financial help'],
    }
  }

  // 7. Concern classification (run before direct department lookup when user describes a problem).
  const classification = classifyConcern(trimmed)
  const departmentMatch = findDepartmentByName(normalized)

  if (departmentMatch && classification.score <= 4) {
    return buildDepartmentReply(departmentMatch, isStaff)
  }

  // 8. FAQ lookup for platform questions (attachments, privacy, priorities, tracking).
  const faqMatch = findBestFaq(normalized)
  if (faqMatch && classification.score <= 3) {
    return {
      text: faqMatch.a,
      card: {
        eyebrow: 'Campus Connect guide',
        title: faqMatch.q,
      },
      actions: isStaff ? [] : [{ label: 'Open Get Support', kind: 'assistant', payload: '' }],
      suggestions: ['List all departments', 'Show my requests'],
    }
  }

  // 9. Matched support concern -> recommend department + one-click prefill into Get Support.
  if (classification.score > 0) {
    return buildConcernReply(trimmed, classification, isStaff)
  }

  // 10. Greetings, thanks, or general help.
  if (THANKS_TERMS.some((term) => countTerm(normalized, term) > 0)) {
    return {
      text: 'You are welcome. Let me know if you want to check another request, ask about a department, or start a support request.',
      suggestions: isStaff
        ? ['Queue summary', 'List all departments']
        : ['Show my requests', 'How do I submit a request?'],
    }
  }

  if (
    GREETING_TERMS.some((term) => countTerm(normalized, term) > 0) ||
    HELP_TERMS.some((term) => countTerm(normalized, term) > 0)
  ) {
    return {
      text: `Hi ${user?.name || 'there'}. I can help you find the right support department, answer Campus Connect questions, or check the status of your saved requests.`,
      suggestions: isStaff
        ? ['Queue summary', 'Show urgent requests', 'List all departments']
        : ['I need help with coursework', 'Can I attach documents?', 'Show my requests'],
    }
  }

  // 11. Honest fallback when no rule matched.
  return {
    text: 'I am not sure which department fits yet. You can describe your concern with a bit more detail (for example fees, coursework, housing, exams, or wellbeing), or let the Student Support Centre review it.',
    actions: isStaff
      ? [{ label: 'Open Staff queue', kind: 'navigate', payload: 'staff' }]
      : [
          {
            label: 'Continue in Get Support',
            kind: 'assistant',
            payload: trimmed.length >= 12 ? trimmed : '',
          },
          { label: 'Browse Resources', kind: 'navigate', payload: 'resources' },
        ],
    suggestions: ['List all departments', 'How do I submit a request?', 'Show my requests'],
  }
}
