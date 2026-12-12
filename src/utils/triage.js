/**
 * Campus Connect — triage rules.
 *
 * Triage is deliberately separate from keyword classification:
 *  - triage.js decides urgency, safety questions and follow-ups
 *  - classify.js matches a description to a support category and department
 *
 * The rules are transparent and local. They are not a medical assessment.
 */

import { hasAnyTerm, normalizeText } from './textMatch.js'
import { CATEGORY_LABELS } from './constants.js'

export const SAFETY_QUESTION =
  'Are you or someone else in immediate danger, or do you need emergency help right now?'

export const SAFETY_CHECK_ANSWERS = ['Yes, I need help now', 'No, I need support with something else']

export const FOLLOW_UPS = {
  financial: [
    {
      id: 'financial-scholarship',
      categoryKey: 'financial',
      question: 'Is your scholarship delayed or pending?',
      options: ['Yes', 'No', 'Not applicable'],
    },
    {
      id: 'financial-fees',
      categoryKey: 'financial',
      question: 'Are you having difficulty paying your fees?',
      options: ['Yes, I cannot pay right now', 'Not yet, but I am worried', 'No'],
    },
    {
      id: 'financial-expenses',
      categoryKey: 'financial',
      question: 'Are daily expenses becoming difficult to manage?',
      options: ['Yes', 'Sometimes', 'No'],
    },
    {
      id: 'financial-classes',
      categoryKey: 'financial',
      question: 'Is this affecting your ability to attend classes?',
      options: ['Yes, I am missing classes', 'Sometimes', 'No'],
    },
  ],
  health: [
    {
      id: 'health-access',
      categoryKey: 'health',
      question: 'Do you need help accessing medical support?',
      options: ['Yes', 'Not right now'],
    },
    {
      id: 'health-routine',
      categoryKey: 'health',
      question: 'Is an existing health condition affecting your daily routine?',
      options: ['Yes', 'Sometimes', 'No'],
    },
    {
      id: 'health-appointments',
      categoryKey: 'health',
      question: 'Do you need help with medication or appointments?',
      options: ['Yes', 'No'],
    },
    {
      id: 'health-privacy',
      categoryKey: 'health',
      question: 'Would you prefer to discuss this privately?',
      options: ['Yes, privately', 'Standard support is fine'],
    },
  ],
  academic: [
    {
      id: 'academic-attendance',
      categoryKey: 'academic',
      question: 'Is your attendance close to the required minimum?',
      options: ['Yes', 'Not sure', 'No'],
    },
    {
      id: 'academic-coursework',
      categoryKey: 'academic',
      question: 'Are you struggling with coursework?',
      options: ['Yes, one subject', 'Yes, several subjects', 'No'],
    },
    {
      id: 'academic-impact',
      categoryKey: 'academic',
      question: 'Is a health or personal situation affecting your classes?',
      options: ['Yes', 'Somewhat', 'No'],
    },
    {
      id: 'academic-faculty',
      categoryKey: 'academic',
      question: 'Would you like help communicating with faculty?',
      options: ['Yes, please', 'Not right now'],
    },
  ],
  accommodation: [
    {
      id: 'accommodation-facilities',
      categoryKey: 'accommodation',
      question: 'Are you facing difficulties with hostel facilities?',
      options: ['Yes', 'No', 'I live off-campus'],
    },
    {
      id: 'accommodation-mess',
      categoryKey: 'accommodation',
      question: 'Is your food or mess arrangement affecting your wellbeing?',
      options: ['Yes', 'Sometimes', 'No'],
    },
    {
      id: 'accommodation-safe',
      categoryKey: 'accommodation',
      question: 'Do you have a safe place to stay?',
      options: ['Yes', 'No, I do not'],
      escalateOption: 'No, I do not',
      essential: true,
    },
  ],
  mental: [
    {
      id: 'mental-safety',
      categoryKey: 'mental',
      question: 'Do you feel safe right now?',
      options: ['Yes, I feel safe', 'No, I do not feel safe'],
      escalateOption: 'No, I do not feel safe',
      essential: true,
    },
    {
      id: 'mental-contact',
      categoryKey: 'mental',
      question: 'Would you like a member of the support team to reach out to you?',
      options: ['Yes, please contact me', 'I would prefer to contact them'],
    },
  ],
  personal: [
    {
      id: 'personal-kind',
      categoryKey: 'personal',
      question: 'Which best describes your situation?',
      options: ['Family or personal matter', 'Discrimination or harassment', 'Other personal concern'],
    },
    {
      id: 'personal-contact',
      categoryKey: 'personal',
      question: 'Would you like someone from the support team to contact you?',
      options: ['Yes, please', 'I would prefer to contact them'],
    },
  ],
  general: [
    {
      id: 'general-kind',
      categoryKey: 'general',
      question: 'Which area is closest to your concern?',
      options: ['Academic', 'Financial', 'Wellbeing', 'Not sure'],
    },
    {
      id: 'general-contact',
      categoryKey: 'general',
      question: 'Would you like someone from the support team to contact you?',
      options: ['Yes, please', 'I would prefer to contact them'],
    },
  ],
}

const URGENT_TERMS = [
  'suicide',
  'suicidal',
  'kill myself',
  'end my life',
  'self harm',
  'self-harm',
  'hurt myself',
  'overdose',
  'rape',
  'assault',
  'attacked',
  'abuse',
  'violence',
  'threatened',
  'immediate danger',
  'emergency',
  'unsafe',
  'homeless',
  'nowhere to sleep',
  'nowhere to live',
  'panic attack',
]

const HIGH_TERMS = [
  'failing',
  'fail',
  'failed',
  'cannot afford',
  "can't afford",
  'unable to pay',
  'cannot pay',
  "can't pay",
  'evict',
  'arrears',
  'depressed',
  'hopeless',
  'overwhelmed',
  'anxious',
  'anxiety',
  'panic',
  'stress',
  'stressed',
  'deadline',
  'final warning',
  'kicked out',
  'no money',
  'withdraw',
]

export function isEmergencyText(description) {
  return hasAnyTerm(normalizeText(description), URGENT_TERMS)
}

/** Return the priority level for a description and its category. */
export function detectPriority(description, categoryKey) {
  const text = normalizeText(description)

  if (hasAnyTerm(text, URGENT_TERMS)) return 'Urgent'

  // Wellbeing and finance concerns need timely human attention by default.
  if (categoryKey === 'mental' || categoryKey === 'financial') return 'High'
  if (hasAnyTerm(text, HIGH_TERMS)) return 'High'

  return 'Normal'
}

export function raisePriority(priority, minimum = 'High') {
  const order = ['Normal', 'High', 'Urgent']
  return order.indexOf(priority) >= order.indexOf(minimum) ? priority : minimum
}

/** Follow-up questions for a category. */
export function getFollowUps(categoryKey) {
  return FOLLOW_UPS[categoryKey] || FOLLOW_UPS.general
}

/** Follow-up questions for multiple selected concern keys, preserving order. */
export function getFollowUpsForConcerns(concernKeys = []) {
  const keys = Array.isArray(concernKeys) ? concernKeys : []
  const list = []
  keys.forEach((key) => {
    const items = FOLLOW_UPS[key] || []
    items.forEach((item) => {
      list.push({
        ...item,
        categoryKey: key,
        categoryLabel: CATEGORY_LABELS[key] || 'Support',
      })
    })
  })
  return list
}

/** Compute overall priority across multiple concerns, impact, and optional text. */
export function detectPriorityForConcerns({
  concernKeys = [],
  description = '',
  overallImpact = '',
  escalated = false,
}) {
  if (escalated) return 'Urgent'
  const text = normalizeText(description)
  if (hasAnyTerm(text, URGENT_TERMS)) return 'Urgent'
  if (
    concernKeys.includes('mental') ||
    concernKeys.includes('financial') ||
    concernKeys.includes('health') ||
    overallImpact === 'Almost every day' ||
    overallImpact === 'Frequently' ||
    hasAnyTerm(text, HIGH_TERMS)
  ) {
    return 'High'
  }
  return 'Normal'
}

/** True when an answer marks the request as needing immediate attention. */
export function answersNeedEscalation(questions, answers) {
  return questions.some((question) => {
    const answer = answers[question.id]
    return question.escalateOption && answer === question.escalateOption
  })
}

export function answeredList(questions, answers) {
  return questions
    .map((question) => ({ question: question.question, answer: answers[question.id] }))
    .filter((item) => Boolean(item.answer))
}

/** Ready-made urgent result used when the safety check is positive. */
export const EMERGENCY_RESULT = {
  categoryKey: 'mental',
  categoryLabel: 'Mental Wellbeing',
  department: 'Counselling Services',
  related: ['Student Support Centre', 'Health Services'],
  priority: 'Urgent',
  explanation:
    'Your safety check reported an immediate concern. This request is marked Urgent and routed to Counselling Services, with the Student Support Centre alerted for human follow-up.',
  matched: [],
  score: 0,
  needsClarification: false,
  escalated: true,
}
