/**
 * Shared request selectors and summary calculations used across pages and components.
 */

/** Return the most recent student-visible update message on a request, if any. */
export function getLatestStudentUpdate(request) {
  if (!request) return null
  return (
    [...(request.history || [])]
      .reverse()
      .find((entry) => !entry.internal && entry.type === 'update') || null
  )
}

/** Return request history filtered for student visibility (excludes internal staff notes). */
export function getPublicHistory(request) {
  return (request?.history || []).filter((entry) => !entry.internal)
}

/** Compute status and priority summary counts for a list of requests. */
export function getStatusCounts(requests = []) {
  return {
    total: requests.length,
    pending: requests.filter((request) => request.status === 'Submitted').length,
    inProgress: requests.filter(
      (request) => request.status === 'Reviewed' || request.status === 'In Progress',
    ).length,
    resolved: requests.filter((request) => request.status === 'Resolved').length,
    high: requests.filter((request) => request.priority === 'High').length,
    urgent: requests.filter((request) => request.priority === 'Urgent').length,
  }
}
