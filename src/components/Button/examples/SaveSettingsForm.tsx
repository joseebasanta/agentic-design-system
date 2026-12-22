import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '@joseebasanta/agentic-design-system'

export type SaveSettingsFormProps = {
  /** Persist the value. Reject to show the inline error. */
  saveChanges: (name: string) => Promise<void>
}

/**
 * Save a form once and report the outcome.
 * - Set `loading` before awaiting. A ref guard blocks every submission path (click, Enter, Space, requestSubmit).
 * - Loading keeps focus, width and the accessible name; the button is aria-disabled, not disabled.
 * - On failure keep the entered value, show an alert and allow retry. Keep the button primary.
 */
export function SaveSettingsForm({ saveChanges }: SaveSettingsFormProps) {
  const nameId = useId()
  const errorId = useId()
  const inFlight = useRef(false)
  const [name, setName] = useState('Atlas')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current) return
    inFlight.current = true
    setSaving(true)
    setStatus('')
    setError('')
    try {
      await saveChanges(name)
      setStatus('Changes saved.')
    } catch {
      setError('Your changes could not be saved. Try again.')
    } finally {
      inFlight.current = false
      setSaving(false)
    }
  }

  return (
    <form aria-label="Project settings" onSubmit={handleSubmit}
      style={{ display: 'grid', justifyItems: 'start', gap: 'var(--ads-spacing-12)' }}>
      <label htmlFor={nameId} className="ads-type-label-sm">Project name</label>
      <input id={nameId} value={name} readOnly={saving} onChange={(event) => setName(event.target.value)}
        aria-describedby={error ? errorId : undefined} />
      {error && <p id={errorId} role="alert" className="ads-type-paragraph-sm">{error}</p>}
      <Button type="submit" loading={saving} loadingMessage="Saving changes.">Save changes</Button>
      <p role="status" className="ads-type-paragraph-sm">{status}</p>
    </form>
  )
}
