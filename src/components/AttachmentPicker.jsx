import { FileText, Image as ImageIcon, Paperclip, Trash2, Upload } from 'lucide-react'
import { useId, useRef } from 'react'
import { formatBytes } from '../utils/format.js'
import { MAX_ATTACHMENTS, validateAttachmentBatch } from '../utils/validation.js'

export default function AttachmentPicker({ files, onChange, error, onError, disabled = false }) {
  const inputRef = useRef(null)
  const inputId = useId()

  function handleFiles(event) {
    const result = validateAttachmentBatch(event.target.files, files.length)
    if (result.errors.length > 0) onError(result.errors.join(' '))
    else onError('')
    if (result.accepted.length > 0) onChange([...files, ...result.accepted])
    event.target.value = ''
  }

  function removeAt(index) {
    onChange(files.filter((_, position) => position !== index))
    onError('')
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
        <p className="mt-2 rounded-xl border border-[#E9C0C0] bg-[#FCEFEF] px-3 py-2 text-xs text-[#8C3A3A]" role="alert">
          {error}
        </p>
      )}

      {files.length > 0 && (
        <ul className="mt-2.5 space-y-2">
          {files.map((file, index) => {
            const Icon = file.type === 'application/pdf' ? FileText : ImageIcon
            return (
              <li
                key={`${file.name}-${file.lastModified}-${index}`}
                className="flex items-center gap-3 rounded-2xl border border-line/80 bg-white/80 px-3.5 py-2.5"
              >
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
              </li>
            )
          })}
        </ul>
      )}

      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted">
        <Paperclip className="h-3.5 w-3.5" />
        Documents are optional. You can add them later by asking the support team.
      </p>
    </div>
  )
}
