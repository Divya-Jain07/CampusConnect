import { DEPARTMENT_DIRECTORY } from '../data/campusKnowledge.js'

/** Shared vocabulary for Campus Connect. One source of truth for every screen. */

export const STATUSES = ['Submitted', 'Reviewed', 'In Progress', 'Resolved']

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
  mental: 'Mental Wellbeing',
  career: 'Career',
  accommodation: 'Accommodation',
  personal: 'Personal',
  general: 'General Student Support',
}

export const CATEGORY_OPTIONS = Object.values(CATEGORY_LABELS)

export function requestTitle(categoryLabel) {
  return `${categoryLabel} support request`
}
