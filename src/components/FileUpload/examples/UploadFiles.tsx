import { useRef, useState } from 'react'
import { FileUpload, FileUploadCard } from '@joseebasanta/agentic-design-system'

type Item = { id: number; file: File; status: 'uploading' | 'success' | 'error'; sent: number }

export type UploadFilesProps = {
  /** Sends one file. Reject the promise when it fails, and stop when `signal` aborts. */
  upload: (file: File, options: { signal: AbortSignal; onProgress: (sentBytes: number) => void }) => Promise<void>
}

const limit = 50 * 1024 * 1024
const formatSize = (bytes: number) => bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`

/**
 * Several files, each with its own progress.
 * - Every file starts at once. One that fails does not stop the others.
 * - The message names the files that were not added, and repeats the limits.
 * - After a file is removed, focus goes to the upload area, because its button is gone.
 */
export function UploadFiles({ upload }: UploadFilesProps) {
  const field = useRef<HTMLInputElement>(null)
  const running = useRef(new Map<number, AbortController>())
  const nextId = useRef(0)
  const [items, setItems] = useState<Item[]>([])
  const [error, setError] = useState<string>()

  const change = (id: number, next: Partial<Item>) => setItems((current) => current.map((item) => item.id === id ? { ...item, ...next } : item))

  async function start(id: number, file: File) {
    const controller = new AbortController()
    running.current.set(id, controller)
    change(id, { status: 'uploading', sent: 0 })
    try {
      await upload(file, { signal: controller.signal, onProgress: (sent) => change(id, { sent }) })
      change(id, { status: 'success', sent: file.size })
    } catch {
      change(id, { status: 'error' })
    }
  }

  function add(files: File[]) {
    setError(undefined)
    const added = files.map((file): Item => ({ id: nextId.current++, file, status: 'uploading', sent: 0 }))
    setItems((current) => [...current, ...added])
    for (const { id, file } of added) void start(id, file)
  }

  function remove(id: number) {
    running.current.get(id)?.abort()
    setItems((current) => current.filter((item) => item.id !== id))
    field.current?.focus()
  }

  return (
    <div style={{ display: 'grid', gap: 'var(--ads-spacing-12)' }}>
      <FileUpload ref={field} multiple label="Choose files or drag & drop them here." description="JPEG, PNG or PDF, up to 50 MB each."
        accept=".pdf, image/jpeg, image/png" maxSize={limit} error={error} onFilesAdd={add}
        onFilesReject={(rejections) => setError(`Not added: ${rejections.map(({ file }) => file.name).join(', ')}. Use JPEG, PNG or PDF, up to 50 MB each.`)} />
      {items.length > 0 && (
        <ul aria-label="Files" style={{ display: 'grid', gap: 'var(--ads-spacing-12)', margin: 0, padding: 0, listStyle: 'none' }}>
          {items.map(({ id, file, status, sent }) => (
            <li key={id}>
              <FileUploadCard status={status} progress={status === 'uploading' ? sent / file.size * 100 : undefined}
                description={status === 'uploading' ? `${formatSize(sent)} of ${formatSize(file.size)}` : formatSize(file.size)}
                onRetry={() => start(id, file)} onRemove={() => remove(id)}>{file.name}</FileUploadCard>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
