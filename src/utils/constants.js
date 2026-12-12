import { DEPARTMENT_DIRECTORY } from '../data/campusKnowledge.js'

/** Shared vocabulary for Campus Connect. One source of truth for every screen. */

export const STATUSES = ['Submitted', 'Reviewed', 'In Progress', 'Resolved']

export const REFERRAL_STATUSES = [
  'Received',
  'Under Review',
  'Contact Pending',
  'In Progress',
  'Resolved',
]

export const STATUS_HINTS = {
  Submitted: 'Your request has been received and is waiting for a first review.',
  Reviewed: 'The support team has read your request and is deciding the next step.',
  'In Progress': 'The support team is working on your request.',
  Resolved: 'The support team has closed this request.',
}

export const PRIORITIES = ['Normal', 'High', 'Urgent']

export const DEPARTMENTS = DEPARTMENT_DIRECTORY.map((department) => department.name)

export const CATEGORY_LABELS = {
  academic: 'Academic',
  financial: 'Financial',
  health: 'Health',
  mental: 'Mental Wellbeing',
  career: 'Career',
  accommodation: 'Accommodation',
  personal: 'Personal',
  general: 'General Student Support',
}

export const CONCERN_OPTIONS = [
  {
    key: 'financial',
    label: 'Financial difficulties',
    description: 'Delayed scholarships, tuition fees, or everyday expenses.',
    defaultDepartment: 'Financial Aid Office',
  },
  {
    key: 'health',
    label: 'Health or medical concerns',
    description: 'Accessing medical care, appointments, or ongoing health needs.',
    defaultDepartment: 'Health Services',
  },
  {
    key: 'academic',
    label: 'Academic pressure or attendance',
    description: 'Coursework stress, attendance minimums, or faculty communication.',
    defaultDepartment: 'Academic Advising',
  },
  {
    key: 'accommodation',
    label: 'Hostel or accommodation issues',
    description: 'Hostel facilities, mess arrangements, or housing safety.',
    defaultDepartment: 'Housing Office',
  },
  {
    key: 'mental',
    label: 'Mental and emotional wellbeing',
    description: 'Feeling overwhelmed, anxious, isolated, or needing someone to talk to.',
    defaultDepartment: 'Counselling Services',
  },
  {
    key: 'personal',
    label: 'Other personal concerns',
    description: 'Family matters, personal situations, or anything else on your mind.',
    defaultDepartment: 'Student Affairs',
  },
]

export const IMPACT_OPTIONS = [
  'Rarely',
  'Sometimes',
  'Frequently',
  'Almost every day',
]

export const CATEGORY_OPTIONS = Object.values(CATEGORY_LABELS)

export function requestTitle(categoryLabel) {
  return `${categoryLabel} support request`
}
