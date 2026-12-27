import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, FileFormatIcon, FileUpload, FileUploadCard, Icon, LinkButton } from '@joseebasanta/agentic-design-system'

export type ImportContactsProps = { templateHref: string; onPreview: (file: File) => void }

/**
 * One file of one format, in a form.
 * - The card takes the place of the area, because a second file is not possible.
 * - Without a file, "Preview" says what is missing. It is not disabled.
 * - CSV needs both the ending and the type in `accept`.
 */
export function ImportContacts({ templateHref, onPreview }: ImportContactsProps) {
  const field = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File>()
  const [error, setError] = useState<string>()

  function submit(event: FormEvent) {
    event.preventDefault()
    if (file) return onPreview(file)
    setError('Choose a CSV file first.')
    field.current?.focus()
  }

  return (
    <form onSubmit={submit} noValidate style={{ display: 'grid', gap: 'var(--ads-spacing-16)', justifyItems: 'start' }}>
      {file ? (
        <FileUploadCard description={`${Math.ceil(file.size / 1024)} KB`} onRemove={() => setFile(undefined)}>{file.name}</FileUploadCard>
      ) : (
        <FileUpload ref={field} label="Import a CSV file" description="Drop it here, or click to choose it. Up to 5 MB." icon={<FileFormatIcon format="csv" size={32} />}
          accept=".csv, text/csv" maxSize={5 * 1024 * 1024} error={error}
          onFilesAdd={([first]) => { setError(undefined); setFile(first) }}
          onFilesReject={([{ file: rejected, reason }]) => setError(reason === 'count' ? 'Add one file at a time.' : `${rejected.name} is not a CSV file under 5 MB.`)} />
      )}
      <LinkButton href={templateHref} appearance="neutral" leadingIcon={<Icon name="download-cloud-2-line" size={20} />}>Download CSV template</LinkButton>
      <Button type="submit" size="small" appearance="neutral" fullWidth>Preview</Button>
    </form>
  )
}
