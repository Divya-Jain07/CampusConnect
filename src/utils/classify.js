/**
 * Campus Connect — simulated concern classification.
 *
 * This is a transparent, rule-based keyword matcher. It is NOT an AI model and
 * NOT a clinical risk assessment. It scores a student's description against a
 * small set of university support topics and returns the best match.
 */

import { CATEGORY_LABELS, CONCERN_OPTIONS } from './constants.js'
import { detectPriority, detectPriorityForConcerns } from './triage.js'
import { countTerm, normalizeText } from './textMatch.js'

const RULES = [
  {
    categoryKey: 'mental',
    department: 'Counselling Services',
    related: ['Student Support Centre'],
    keywords: {
      'stress': 3,
      'stressed': 3,
      'stressful': 3,
      'anxious': 3,
      'anxiety': 3,
      'depressed': 4,
      'depression': 4,
      'overwhelmed': 3,
      'overwhelming': 3,
      'mental health': 5,
      'mentally': 3,
      'panic': 3,
      'hopeless': 4,
      'lonely': 2,
      'loneliness': 2,
      'burnout': 3,
      'burned out': 3,
      'burnt out': 3,
      'counselling': 4,
      'counseling': 4,
      'emotional': 2,
      'cannot cope': 4,
      "can't cope": 4,
      'not coping': 3,
      'crying': 2,
      'sleep': 1,
      'suicidal': 6,
      'suicide': 6,
      'self harm': 6,
      'self-harm': 6,
      'kill myself': 6,
      'end my life': 6,
      'want to die': 6,
      'hurt myself': 5,
      'not safe': 4,
    },
    explanation:
      'Your description points to emotional well-being, not an administrative task. Counselling Services offers confidential, human support from qualified university professionals.',
  },
  {
    categoryKey: 'financial',
    department: 'Financial Aid Office',
    related: ['Student Affairs'],
    keywords: {
      'financial': 3,
      'financial difficulties': 5,
      'financial difficulty': 5,
      'fees': 4,
      'tuition': 4,
      'tuition fee': 5,
      'semester fee': 5,
      'semester fees': 5,
      'scholarship': 4,
      'bursary': 3,
      'loan': 3,
      'money': 3,
      'afford': 3,
      "can't pay": 5,
      'cannot pay': 5,
      'unable to pay': 5,
      'payment': 3,
      'pay my': 3,
      'debt': 2,
      'expenses': 2,
      'funding': 2,
      'grant': 2,
      'fee waiver': 4,
    },
    explanation:
      'Your concern is mainly about tuition payments and financial difficulty. The Financial Aid Office is the right team to review fee support, payment plans and available funding.',
  },
  {
    categoryKey: 'academic',
    department: 'Academic Advising',
    related: ['Student Support Centre'],
    keywords: {
      'fail': 4,
      'failing': 4,
      'failed': 4,
      'subject': 3,
      'course': 3,
      'coursework': 3,
      'academic': 3,
      'grades': 3,
      'grade': 2,
      'attendance': 3,
      'attending classes': 3,
      'missed classes': 3,
      'missing classes': 2,
      'studies': 2,
      'lectures': 2,
      'assignment': 3,
      'deadline': 2,
      'tutor': 2,
      'lecturer': 2,
      'module': 2,
      'semester': 1,
      'academic guidance': 4,
      'study plan': 3,
    },
    explanation:
      'Your concern is academic in nature. Academic Advising helps with subject difficulty, attendance, study plans and academic progress, and can involve your department if needed.',
  },
  {
    categoryKey: 'accommodation',
    department: 'Housing Office',
    related: ['Student Affairs'],
    keywords: {
      'accommodation': 5,
      'hostel': 4,
      'dorm': 4,
      'dormitory': 4,
      'housing': 4,
      'roommate': 4,
      'room mate': 4,
      'flat': 2,
      'apartment': 3,
      'rent': 3,
      'landlord': 3,
      'warden': 3,
      'hall of residence': 4,
      'evict': 4,
      'eviction': 4,
      'deposit': 2,
      'no place to stay': 5,
      'nowhere to live': 5,
    },
    explanation:
      'Your concern relates to where you live. The Housing Office manages campus residences, room changes, tenancy issues and housing support.',
  },
  {
    categoryKey: 'career',
    department: 'Career Services',
    related: ['Academic Advising'],
    keywords: {
      'internship': 5,
      'intern': 3,
      'career': 4,
      'job': 3,
      'placement': 3,
      'cv': 3,
      'resume': 3,
      'interview': 3,
      'graduate scheme': 4,
      'employment': 3,
      'work experience': 3,
      'employability': 3,
      'linkedin': 2,
      'part time work': 2,
    },
    explanation:
      'Your concern is about work, internships or career direction. Career Services supports CV reviews, internships, placements and interview preparation.',
  },
  {
    categoryKey: 'academic',
    department: 'Examination Cell',
    related: ['Academic Advising'],
    keywords: {
      'examination': 4,
      'examinations': 4,
      'exam': 2,
      'results': 3,
      're-mark': 4,
      'remark': 3,
      'reassessment': 4,
      're-sit': 4,
      'resit': 4,
      'supplementary exam': 4,
      'hall ticket': 4,
      'invigilator': 3,
      'malpractice': 4,
      'exam schedule': 3,
      'exam timings': 3,
    },
    explanation:
      'Your concern is about examinations, results or exam administration. The Examination Cell handles exam schedules, results, re-marks, re-assessments and examination rules.',
  },
  {
    categoryKey: 'personal',
    department: 'Disability Support',
    related: ['Academic Advising'],
    keywords: {
      'disability': 5,
      'disabled': 4,
      'dyslexia': 4,
      'adhd': 4,
      'autism': 4,
      'accessibility': 4,
      'accessible': 3,
      'extra time': 3,
      'accommodations for my': 4,
      'learning difficulty': 4,
      'chronic condition': 4,
    },
    explanation:
      'Your concern relates to a disability or accessibility need. Disability Support can arrange adjustments such as extra exam time, accessible materials and adapted teaching.',
  },
  {
    categoryKey: 'personal',
    department: 'Health Services',
    related: ['Student Support Centre'],
    keywords: {
      'sick': 2,
      'illness': 3,
      'medical': 3,
      'doctor': 3,
      'hospital': 3,
      'injury': 3,
      'injured': 3,
      'surgery': 3,
      'clinic': 3,
      'health services': 3,
      'nurse': 2,
    },
    explanation:
      'Your concern relates to physical health. Campus Health Services can provide assessment, treatment and medical evidence for academic concessions.',
  },
  {
    categoryKey: 'personal',
    department: 'International Student Office',
    related: ['Student Affairs'],
    keywords: {
      'visa': 5,
      'immigration': 5,
      'passport': 4,
      'international student': 4,
      'study abroad': 4,
      'exchange programme': 4,
      'exchange program': 4,
      'work permit': 4,
      'i-20': 4,
      'cas': 3,
    },
    explanation:
      'Your concern relates to your international status. The International Student Office advises on visas, immigration requirements and exchange matters.',
  },
  {
    categoryKey: 'academic',
    department: 'Library Services',
    related: ['Academic Advising'],
    keywords: {
      'library': 5,
      'book': 2,
      'books': 2,
      'journal': 3,
      'database': 2,
      'citation': 3,
      'referencing': 3,
      'study space': 3,
      'e-resources': 3,
    },
    explanation:
      'Your concern relates to library resources or study materials. Library Services can help with books, journals, referencing and study space.',
  },
  {
    categoryKey: 'personal',
    department: 'Student Affairs',
    related: ['Student Support Centre'],
    keywords: {
      'bullying': 4,
      'bullied': 4,
      'harassment': 4,
      'harassed': 4,
      'discrimination': 4,
      'family': 3,
      'relationship': 3,
      'bereavement': 4,
      'grief': 4,
      'personal': 2,
      'personal issues': 4,
      'complaint': 3,
      'student life': 2,
    },
    explanation:
      'Your concern is a general student or personal matter. Student Affairs coordinates cases that do not sit with a single service and can involve other teams as needed.',
  },
]

/**
 * Classify a description.
 * @returns {{categoryKey:string, categoryLabel:string, department:string,
 *   related:string[], priority:string, explanation:string, matched:string[],
 *   score:number, needsClarification:boolean}}
 */
export function classifyConcern(description) {
  const text = normalizeText(description)
  const lower = text.trim()
  const wordCount = lower ? lower.split(' ').filter(Boolean).length : 0

  let best = null

  RULES.forEach((rule) => {
    let score = 0
    const matched = []
    Object.entries(rule.keywords).forEach(([term, weight]) => {
      const hits = countTerm(text, term)
      if (hits > 0) {
        score += weight * Math.min(hits, 2)
        matched.push(term)
      }
    })
    if (!best || score > best.score) {
      best = { ...rule, score, matched }
    }
  })

  const unclear = !best || best.score === 0

  if (unclear) {
    return {
      categoryKey: 'general',
      categoryLabel: CATEGORY_LABELS.general,
      department: 'Student Support Centre',
      related: ['Student Affairs'],
      priority: detectPriority(description, 'general'),
      explanation:
        'We could not confidently match your description to one department. The Student Support Centre will read your concern and connect you with the right team.',
      matched: [],
      score: 0,
      needsClarification: true,
    }
  }

  return {
    categoryKey: best.categoryKey,
    categoryLabel: CATEGORY_LABELS[best.categoryKey],
    department: best.department,
    related: best.related,
    priority: detectPriority(description, best.categoryKey),
    explanation: best.explanation,
    matched: best.matched.slice(0, 5),
    score: best.score,
    needsClarification: wordCount < 4 || best.categoryKey === 'mental',
  }
}

const CONCERN_DEPARTMENT_REASON = {
  financial:
    'Selected financial difficulties — Financial Aid Office reviews scholarship delays, fee support, and hardship assistance.',
  health:
    'Selected health or medical concerns — Health Services coordinates medical support, appointments, and academic health documentation.',
  academic:
    'Selected academic pressure or attendance — Academic Advising supports coursework, attendance concerns, and faculty communication.',
  accommodation:
    'Selected hostel or accommodation issues — Housing Office handles hostel facilities, mess concerns, and safe housing.',
  mental:
    'Selected mental and emotional wellbeing — Counselling Services provides confidential wellbeing support from university professionals.',
  personal:
    'Selected other personal concerns — Student Affairs coordinates personal matters and cross-team support.',
}

/**
 * Build a coordinated multi-department support plan from selected concerns,
 * category-specific answers, overall impact, and optional free-text description.
 */
export function buildCoordinatedPlan({
  concernKeys = [],
  questions = [],
  answers = {},
  overallImpact = '',
  description = '',
  escalated = false,
}) {
  const selected = Array.isArray(concernKeys) ? concernKeys : []
  const byDepartment = new Map()

  selected.forEach((key) => {
    const option = CONCERN_OPTIONS.find((item) => item.key === key)
    if (!option) return
    const dept = option.defaultDepartment
    const relevantQuestions = questions.filter((q) => q.categoryKey === key)
    const relevantAnswers = relevantQuestions
      .map((q) => ({ question: q.question, answer: answers[q.id] }))
      .filter((item) => Boolean(item.answer))

    if (!byDepartment.has(dept)) {
      byDepartment.set(dept, {
        department: dept,
        concernKeys: [key],
        concernLabels: [option.label],
        reason: CONCERN_DEPARTMENT_REASON[key] || option.description,
        answers: relevantAnswers,
      })
    } else {
      const existing = byDepartment.get(dept)
      existing.concernKeys.push(key)
      existing.concernLabels.push(option.label)
      existing.answers.push(...relevantAnswers)
    }
  })

  // Also check optional free-text for any additional department match (e.g. Career Services / Exam Cell)
  const trimmedText = String(description || '').trim()
  if (trimmedText) {
    const textMatch = classifyConcern(trimmedText)
    if (
      textMatch.score > 0 &&
      textMatch.department !== 'Student Support Centre' &&
      !byDepartment.has(textMatch.department)
    ) {
      byDepartment.set(textMatch.department, {
        department: textMatch.department,
        concernKeys: [textMatch.categoryKey],
        concernLabels: [textMatch.categoryLabel],
        reason: `Mentioned in your additional notes (${textMatch.matched.join(', ')}). ${textMatch.explanation}`,
        answers: [],
      })
    }
  }

  if (byDepartment.size === 0) {
    byDepartment.set('Student Support Centre', {
      department: 'Student Support Centre',
      concernKeys: ['general'],
      concernLabels: [CATEGORY_LABELS.general],
      reason:
        'The Student Support Centre will review your situation and connect you with the appropriate team.',
      answers: [],
    })
  }

  const referrals = Array.from(byDepartment.values()).map((entry) => ({
    department: entry.department,
    concernKeys: entry.concernKeys,
    reason: entry.reason,
    approvedInfo: {
      concerns: entry.concernLabels,
      answers: entry.answers,
      description: trimmedText,
      overallImpact,
    },
    approvedDocumentIds: [],
    consentGranted: true,
    status: 'Received',
    assignedStaff: '',
  }))

  const primaryKey = selected[0] || 'general'
  const primaryDept = referrals[0].department
  const related = referrals.slice(1).map((ref) => ref.department)
  const priority = detectPriorityForConcerns({
    concernKeys: selected,
    description: trimmedText,
    overallImpact,
    escalated,
  })

  const categoryLabel =
    selected.length > 1
      ? 'Coordinated Support'
      : CATEGORY_LABELS[primaryKey] || CATEGORY_LABELS.general

  return {
    title:
      referrals.length > 1
        ? `Coordinated support plan (${referrals.length} departments)`
        : `${categoryLabel} support request`,
    categoryKey: primaryKey,
    categoryLabel,
    department: primaryDept,
    related,
    referrals,
    priority,
    escalated: Boolean(escalated),
    explanation:
      referrals.length > 1
        ? `Your situation spans ${referrals.length} support areas. Each department below will receive only the information relevant to their referral.`
        : referrals[0].reason,
    matched: [],
  }
}
