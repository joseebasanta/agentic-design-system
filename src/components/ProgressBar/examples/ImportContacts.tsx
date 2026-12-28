import { useEffect, useState } from 'react'
import { Button, ProgressBar } from '@joseebasanta/agentic-design-system'

/**
 * An import people can wait for.
 * - The number of contacts says more than the percentage alone.
 * - When it ends, a status text says so. Screen readers do not always say that a bar is full.
 * - Replace the timer with the progress from your server.
 */
export function ImportContacts({ total = 1200 }: { total?: number }) {
  const [imported, setImported] = useState<number>()
  const running = imported !== undefined && imported < total
  const done = imported !== undefined && imported >= total

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setImported((count = 0) => Math.min(total, count + Math.ceil(total / 12))), 400)
    return () => clearTimeout(timer)
  }, [running, imported, total])

  const number = (count: number) => count.toLocaleString('en-US')
  return (
    <div style={{ display: 'grid', gap: 'var(--ads-spacing-16)', justifyItems: 'start' }}>
      {imported !== undefined && (
        <ProgressBar value={imported} max={total} status={done ? 'success' : 'information'}
          description={`${number(imported)} of ${number(total)} contacts`}>
          {done ? 'Contacts imported' : 'Importing contacts'}
        </ProgressBar>
      )}
      <Button size="small" appearance="neutral" visualStyle="stroke" loading={running} loadingMessage="Importing contacts"
        onClick={() => setImported(0)}>
        {done ? 'Import again' : 'Import contacts'}
      </Button>
      <p role="status" className="ads-type-paragraph-sm" style={{ margin: 0, color: 'var(--ads-color-text-sub-600)' }}>
        {done && `Done. ${number(total)} contacts are ready to use.`}
      </p>
    </div>
  )
}
