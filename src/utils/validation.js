/** Central input and attachment validation. */

export const MAX_ATTACHMENTS = 3
export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024
export const MIN_DESCRIPTION_LENGTH = 12
export const MAX_DESCRIPTION_LENGTH = 1200

const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png']
const ALLOWED_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png']

export function validateDescription(value) {
  const text = String(value || '').trim()
  if (!text) return { ok: false, error: 'Please describe what is happening before you continue.' }
  if (text.length < MIN_DESCRIPTION_LENGTH) {
    return {
      ok: false,
      error: 'Please add a little more detail (at least a full sentence) so we can route your concern.',
    }
  }
  if (text.length > MAX_DESCRIPTION_LENGTH) {
    return { ok: false, error: `Please keep your description under ${MAX_DESCRIPTION_LENGTH} characters.` }
  }
  return { ok: true, error: '' }
}

export function validateAttachment(file) {
  if (!file) return { ok: false, error: 'No file was selected.' }
  const extension = String(file.name || '').split('.').pop().toLowerCase()
  const typeOk = ALLOWED_TYPES.includes(file.type) || ALLOWED_EXTENSIONS.includes(extension)
  if (!typeOk) {
    return { ok: false, error: `${file.name}: only PDF, JPG, JPEG and PNG files are accepted.` }
  }
  if (file.size > MAX_ATTACHMENT_BYTES) {
    return { ok: false, error: `${file.name}: the file is larger than 5 MB.` }
  }
  if (file.size === 0) {
    return { ok: false, error: `${file.name}: the file is empty.` }
  }
  return { ok: true, error: '' }
}

/**
 * Check a batch of files against the type, size and count rules.
 * @returns {{accepted: File[], errors: string[]}}
 */
export function validateAttachmentBatch(files, existingCount = 0) {
  const accepted = []
  const errors = []
  const list = Array.from(files || [])

  if (existingCount + list.length > MAX_ATTACHMENTS) {
    errors.push(`You can attach up to ${MAX_ATTACHMENTS} documents per request.`)
  }

  list.forEach((file) => {
    const result = validateAttachment(file)
    if (!result.ok) {
      errors.push(result.error)
      return
    }
    if (existingCount + accepted.length >= MAX_ATTACHMENTS) return
    const duplicate = accepted.some(
      (item) => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified,
    )
    if (!duplicate) accepted.push(file)
  })

  return { accepted, errors }
}
