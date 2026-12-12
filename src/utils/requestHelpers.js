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

/**
 * Return the identity string that department staff should see.
 * Never returns real name/ID when anonymousMode is enabled with a username.
 */
export function getDepartmentDisplayIdentity(request) {
  if (!request) return 'Student'
  if (request.anonymousMode && request.anonymousUsername) {
    return request.anonymousUsername
  }
  return request.ownerName || 'Student'
}

/**
 * Return the department referrals for a request, synthesising one for legacy
 * single-department requests so all views can handle both uniformly.
 */
export function getRequestReferrals(request) {
  if (!request) return []
  if (Array.isArray(request.referrals) && request.referrals.length > 0) {
    return request.referrals
  }
  return [
    {
      department: request.department || 'Student Support Centre',
      concernKeys: request.categoryKey ? [request.categoryKey] : ['general'],
      reason: request.explanation || 'Routed to this department for support.',
      approvedInfo: {
        concerns: request.selectedConcerns?.length ? request.selectedConcerns : [request.category],
        answers: request.answers || [],
        description: request.description || '',
        overallImpact: request.overallImpact || '',
      },
      approvedDocumentIds: (request.attachments || []).map((item) => item.id),
      consentGranted: true,
      status:
        request.status === 'Submitted'
          ? 'Received'
          : request.status === 'Reviewed'
            ? 'Under Review'
            : request.status || 'Received',
      assignedStaff: '',
      updatedAt: request.updatedAt || request.createdAt,
    },
  ]
}

/**
 * Return only the attachment metadata items approved for a given department.
 * For legacy requests without documentPermissions or referrals, preserves existing visibility.
 */
export function getApprovedAttachmentsForDepartment(request, department) {
  if (!request) return []
  const attachments = Array.isArray(request.attachments) ? request.attachments : []
  if (!department) return attachments

  const hasPerms =
    request.documentPermissions && Object.keys(request.documentPermissions).length > 0
  const hasReferrals = Array.isArray(request.referrals) && request.referrals.length > 0

  if (!hasPerms && !hasReferrals) {
    return request.department === department ? attachments : []
  }

  return attachments.filter((att) => {
    const perms = request.documentPermissions?.[att.id]
    if (perms && typeof perms === 'object') {
      return Boolean(perms[department])
    }
    const referral = (request.referrals || []).find((ref) => ref.department === department)
    return Boolean(referral?.approvedDocumentIds?.includes(att.id))
  })
}

/** Derive an overall request status from department referrals. */
export function deriveOverallStatus(referrals = []) {
  if (!referrals.length) return 'Submitted'
  const statuses = referrals.map((ref) => ref.status)
  if (statuses.every((s) => s === 'Resolved')) return 'Resolved'
  if (statuses.some((s) => s === 'In Progress' || s === 'Resolved')) return 'In Progress'
  if (statuses.some((s) => s === 'Under Review' || s === 'Contact Pending' || s === 'Reviewed')) {
    return 'Reviewed'
  }
  return 'Submitted'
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
