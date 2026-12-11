/**
 * Shared text-normalization and word-boundary matching helpers.
 * Used by concern classification, triage rules, and the support chatbot.
 */

export function normalizeText(text) {
  return ` ${String(text || '').toLowerCase().replace(/\s+/g, ' ')} `
}

export function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Count word-boundary matches of a keyword or phrase in normalized text. */
export function countTerm(normalizedText, term) {
  const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegExp(term)}([^a-z0-9]|$)`, 'g')
  const matches = normalizedText.match(pattern)
  return matches ? matches.length : 0
}

/** Return true if normalized text contains any term from the given list. */
export function hasAnyTerm(normalizedText, terms) {
  return terms.some((term) => countTerm(normalizedText, term) > 0)
}
