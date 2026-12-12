import {
  Check,
  FileText,
  Image as ImageIcon,
  Paperclip,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react'
import { useId, useRef } from 'react'
import { formatBytes } from '../utils/format.js'
import { MAX_ATTACHMENTS, validateAttachmentBatch } from '../utils/validation.js'

export default function AttachmentPicker({
  files,
  onChange,
  error,
  onError,
  disabled = false,
  anonymousMode = false,
  departments = [],
  filePermissions = [],
  onPermissionChange,
  privacyAck = '',
  onPrivacyAckChange,
}) {
  const inputRef = useRef(null)
  const inputId = useId()

  function handleFiles(event) {
    const result = validateAttachmentBatch(event.target.files, files.length)
    if (result.errors.length > 0) onError(result.errors.join(' '))
    else onError('')
    if (result.accepted.length > 0) {
      onChange([...files, ...result.accepted])
      onPrivacyAckChange?.('')
    }
    event.target.value = ''
  }

  function removeAt(index) {
    onChange(files.filter((_, position) => position !== index))
    onError('')
    if (files.length <= 1) onPrivacyAckChange?.('')
  }

  function clearAllFiles() {
    onChange([])
    onError('')
    onPrivacyAckChange?.('skip_documents')
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="label">Supporting documents (optional)</p>
        <p className="text-[11px] text-muted">
          PDF, JPG or PNG · up to 5 MB each · {MAX_ATTACHMENTS} files
        </p>
      </div>

      <input
        id={inputId}
        ref={inputRef}
        type="file"
        multiple
        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
        onChange={handleFiles}
        className="sr-only"
        disabled={disabled}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled || files.length >= MAX_ATTACHMENTS}
        className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-white/60 px-4 py-4 text-sm font-medium text-teal-900 transition-colors hover:border-teal-800/40 hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Upload className="h-4 w-4" />
        {files.length >= MAX_ATTACHMENTS ? 'Maximum documents reached' : 'Add a document'}
      </button>

      {error && (
        <p
          className="mt-2 rounded-xl border border-[#E9C0C0] bg-[#FCEFEF] px-3 py-2 text-xs text-[#8C3A3A]"
          role="alert"
        >
          {error}
        </p>
      )}

      {anonymousMode && files.length > 0 && (
        <div
          className="mt-3 rounded-2xl border border-gold/60 bg-sand/45 p-4 text-xs leading-relaxed text-ink"
          role="region"
          aria-label="Document privacy reminder"
        >
          <p className="flex items-center gap-2 font-semibold text-[#7A560C]">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            Check your document before sharing.
          </p>
          <p className="mt-1.5 text-ink/85">
            Your document may contain information that reveals your identity, even when Anonymous
            Support Mode is enabled.
          </p>
          <p className="mt-2 font-medium text-ink/85">Check for:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-ink/80">
            <li>Full name</li>
            <li>Student ID or enrollment number</li>
            <li>Phone number or email</li>
            <li>Address or other personal information</li>
          </ul>
          <p className="mt-2 text-[11px] text-muted">
            CampusConnect does not automatically remove identifying information from uploaded
            documents.
          </p>

          <div className="mt-3 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => onPrivacyAckChange?.('anonymised_copy')}
              className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                privacyAck === 'anonymised_copy'
                  ? 'border-teal-800 bg-teal-800 text-white'
                  : 'border-line bg-white text-ink hover:border-teal-800/40'
              }`}
            >
              <span>I have reviewed and uploaded an anonymised copy</span>
              {privacyAck === 'anonymised_copy' && <Check className="h-3.5 w-3.5 shrink-0" />}
            </button>

            <button
              type="button"
              onClick={clearAllFiles}
              className="flex items-center justify-between rounded-xl border border-line bg-white px-3 py-2 text-left text-xs font-medium text-ink hover:border-teal-800/40"
            >
              <span>Continue without sharing the document</span>
            </button>

            <button
              type="button"
              onClick={() => onPrivacyAckChange?.('share_original_with_identity')}
              className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                privacyAck === 'share_original_with_identity'
                  ? 'border-[#9B2C2C] bg-[#9B2C2C] text-white'
                  : 'border-line bg-white text-ink hover:border-[#9B2C2C]/40'
              }`}
            >
              <span>Share the original document with my identity visible (explicit confirmation)</span>
              {privacyAck === 'share_original_with_identity' && (
                <Check className="h-3.5 w-3.5 shrink-0" />
              )}
            </button>
          </div>
        </div>
      )}

      {files.length > 0 && (
        <ul className="mt-3 space-y-3">
          {files.map((file, index) => {
            const Icon = file.type === 'application/pdf' ? FileText : ImageIcon
            const perms = filePermissions[index] || {}
            return (
              <li
                key={`${file.name}-${file.lastModified}-${index}`}
                className="rounded-2xl border border-line/80 bg-white/85 p-3.5"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-mint text-teal-800">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-ink">{file.name}</p>
                    <p className="text-[11px] text-muted">
                      {formatBytes(file.size)} · {file.type === 'application/pdf' ? 'PDF' : 'Image'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAt(index)}
                    className="rounded-full p-1.5 text-muted transition-colors hover:bg-ivory hover:text-[#9B2C2C]"
                    aria-label={`Remove ${file.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {departments.length > 0 && onPermissionChange && (
                  <div className="mt-3 border-t border-line/60 pt-2.5">
                    <p className="text-[11px] font-semibold text-ink/80">
                      Department access (default: Denied until you allow)
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {departments.map((dept) => {
                        const allowed = Boolean(perms[dept])
                        return (
                          <button
                            key={dept}
                            type="button"
                            aria-pressed={allowed}
                            onClick={() => onPermissionChange(index, dept, !allowed)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
                              allowed
                                ? 'border-teal-800 bg-teal-800 text-white'
                                : 'border-line bg-ivory text-muted hover:border-teal-800/35 hover:text-ink'
                            }`}
                          >
                            <span>{dept}:</span>
                            <span>{allowed ? 'Allow' : 'Deny'}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted">
        <Paperclip className="h-3.5 w-3.5" />
        Documents are optional. You never have to upload proof to request support.
      </p>
    </div>
  )
}
