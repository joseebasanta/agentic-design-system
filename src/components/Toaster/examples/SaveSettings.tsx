import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button, TextInput, toast } from '@joseebasanta/agentic-design-system'

/**
 * Confirms a save with a toast. Needs `<Toaster />` once at the app root.
 * - Say what happened in a few words.
 * - The same `id` replaces the last confirmation, so saving twice shows one toast.
 */
export function SaveSettings() {
  const [name, setName] = useState('Acme Studio')

  function save(event: FormEvent) {
    event.preventDefault()
    toast('Changes saved.', { status: 'success', id: 'save-settings' })
  }

  return (
    <form onSubmit={save} style={{ display: 'grid', justifyItems: 'start', gap: 'var(--ads-spacing-16)', inlineSize: 'min(100%, 20rem)' }}>
      <TextInput label="Workspace name" value={name} onChange={(event) => setName(event.target.value)} />
      <Button type="submit">Save changes</Button>
    </form>
  )
}
