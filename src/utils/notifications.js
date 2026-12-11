/** Notifications are derived from real request events. Nothing is hardcoded. */

export function buildNotifications(requests) {
  const items = []

  requests.forEach((request) => {
    ;(request.history || []).forEach((entry) => {
      if (entry.internal || entry.type === 'note') return

      const base = {
        id: entry.id,
        at: entry.at,
        requestId: request.id,
        status: request.status,
        category: request.category,
        priority: request.priority,
        department: request.department,
      }

      if (entry.type === 'status') {
        items.push({
          ...base,
          kind: 'status',
          title: `${request.id} moved to ${entry.status}`,
          body: entry.text || `${request.category} request is now ${entry.status.toLowerCase()}.`,
        })
        return
      }

      if (entry.type === 'update') {
        items.push({
          ...base,
          kind: 'update',
          title: `New update on ${request.id}`,
          body: entry.text,
        })
        return
      }

      if (entry.type === 'attachment') {
        items.push({
          ...base,
          kind: 'attachment',
          title: `Documents added to ${request.id}`,
          body: entry.text,
        })
        return
      }

      items.push({
        ...base,
        kind: 'created',
        title: `Request ${request.id} received`,
        body: `${request.category} · routed to ${request.department}.`,
      })
    })
  })

  return items.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
}

/** Apply the account's notification preferences. */
export function filterNotifications(items, preferences) {
  if (!preferences) return items
  return items.filter((item) => {
    if (item.kind === 'status' && !preferences.statusUpdates) return false
    if (item.kind === 'update' && !preferences.staffUpdates) return false
    return true
  })
}
