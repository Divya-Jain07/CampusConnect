import { Download, Eye, FileText, Image as ImageIcon, Paperclip } from 'lucide-react'
import { useEffect, useState } from 'react'
import { formatBytes, formatDateTime } from '../utils/format.js'
import { listAttachments } from '../services/store.js'

/** Attachments for one request, loaded from IndexedDB only when needed. */
export default function AttachmentList({
  requestId,
  allowedIds = null,
  emptyText = 'No documents attached.',
}) {
  const [files, setFiles] = useState([])

  useEffect(() => {
    if (!requestId) return undefined
    let active = true
    listAttachments(requestId)
      .then((records) => {
        if (!active) return
        const filtered = Array.isArray(allowedIds)
          ? records.filter((record) => allowedIds.includes(record.id))
          : records
        setFiles(filtered.map((record) => ({ record, url: URL.createObjectURL(record.blob) })))
      })
      .catch(() => setFiles([]))
    return () => {
      active = false
    }
  }, [requestId, allowedIds])

  useEffect(() => {
    return () => {
      files.forEach((file) => URL.revokeObjectURL(file.url))
    }
  }, [files])

  if (files.length === 0) return <p className="text-sm text-muted">{emptyText}</p>

  return (
    <ul className="space-y-2">
      {files.map(({ record, url }) => {
        const Icon = record.type === 'application/pdf' ? FileText : ImageIcon
        return (
          <li
            key={record.id}
            className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white/70 px-3.5 py-2.5"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-mint text-teal-800">
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-ink">{record.name}</p>
              <p className="text-[11px] text-muted">
                {formatBytes(record.size)} · {formatDateTime(record.createdAt)}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-semibold text-teal-900 hover:border-teal-800/40"
              >
                <Eye className="h-3.5 w-3.5" />
                View
              </a>
              <a
                href={url}
                download={record.name}
                className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-semibold text-teal-900 hover:border-teal-800/40"
              >
                <Download className="h-3.5 w-3.5" />
                Save
              </a>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export function AttachmentCount({ request }) {
  const count = request.attachments?.length || 0
  if (!count) return null
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-muted">
      <Paperclip className="h-3.5 w-3.5" />
      {count}
    </span>
  )
}
