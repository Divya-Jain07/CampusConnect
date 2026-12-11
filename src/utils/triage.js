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

export const SAFETY_QUESTION =
  'Are you or someone else in immediate danger, or do you need emergency help right now?'

export const SAFETY_CHECK_ANSWERS = ['Yes, I need help now', 'No, I need support with something else']

export const FOLLOW_UPS = {
  mental: [
    {
      id: 'safety',
      question: 'Do you feel safe right now?',
      options: ['Yes, I feel safe', 'No, I do not feel safe'],
      escalateOption: 'No, I do not feel safe',
      essential: true,
    },
    {
      id: 'contact',
      question: 'Would you like a member of the support team to reach out to you?',
      options: ['Yes, please contact me', 'I would prefer to contact them'],
    },
  ],
  financial: [
    {
      id: 'fees',
      question: 'Is this affecting your ability to pay tuition or semester fees?',
      options: ['Yes, I cannot pay', 'Not yet, but I am worried', 'No, it is a different cost'],
    },
    {
      id: 'classes',
      question: 'Is this preventing you from attending classes?',
      options: ['Yes, I am missing classes', 'Sometimes', 'No'],
    },
  ],
  academic: [
    {
      id: 'subject',
      question: 'Is this about one particular subject or module?',
      options: ['Yes, one subject', 'Several subjects', 'Not sure yet'],
    },
    {
      id: 'need',
      question: 'What would help you most?',
      options: ['Academic guidance', 'Attendance support', 'Exam or assessment support'],
    },
  ],
  career: [
    {
      id: 'stage',
      question: 'Where are you right now?',
      options: ['Looking for an internship', 'Preparing for placements', 'Planning my career direction'],
    },
    {
      id: 'cv',
      question: 'Would a CV or interview review help?',
      options: ['Yes, please', 'Not right now'],
    },
  ],
  accommodation: [
    {
      id: 'type',
      question: 'What kind of accommodation help do you need?',
      options: ['Campus housing or hostel', 'Private housing', 'Room or roommate issue'],
    },
    {
      id: 'shelter',
      question: 'Do you have somewhere safe to stay tonight?',
      options: ['Yes', 'No, I do not'],
      escalateOption: 'No, I do not',
      essential: true,
    },
  ],
  personal: [
    {
      id: 'kind',
      question: 'Which best describes your situation?',
      options: ['Family or personal matter', 'Health concern', 'Discrimination or harassment'],
    },
    {
      id: 'contact',
      question: 'Would you like someone from the support team to contact you?',
      options: ['Yes, please', 'I would prefer to contact them'],
    },
  ],
  general: [
    {
      id: 'kind',
      question: 'Which area is closest to your concern?',
      options: ['Academic', 'Financial', 'Wellbeing', 'Not sure'],
    },
    {
      id: 'contact',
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
