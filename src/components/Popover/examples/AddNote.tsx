import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Icon, Popover, PopoverFooter, TextInput } from '@joseebasanta/agentic-design-system'

export type AddNoteProps = {
  /** Return a rejected promise when the note cannot be saved. */
  onSave: (note: string) => Promise<void>
}

/**
 * One quick change next to the thing it changes.
 * - `form` on the button connects it to the field, so Enter and the button both save.
 * - The note stays when people close it by accident. Only saving empties the field.
 */
export function AddNote({ onSave }: AddNoteProps) {
  const button = useRef<HTMLButtonElement>(null)
  const form = useId()
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const [error, setError] = useState<string>()
  const [saving, setSaving] = useState(false)

  async function save(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    if (!note.trim()) {
      setError('Write a note first.')
      return
    }
    setError(undefined)
    setSaving(true)
    try {
      await onSave(note.trim())
      setNote('')
      setOpen(false)
    } catch {
      setError('We could not save it. Check your connection and try again.')
    }
    setSaving(false)
  }

  return (
    <>
      <Button ref={button} size="small" appearance="neutral" visualStyle="stroke" leadingIcon={<Icon name="sticky-note-line" />}
        aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>Add note</Button>
      <Popover anchor={button} align="end" open={open} onOpenChange={setOpen} title="Add a note" description="Only your team can see it."
        footer={(
          <PopoverFooter>
            <Button size="small" appearance="neutral" visualStyle="stroke" onClick={() => setOpen(false)}>Cancel</Button>
            <Button size="small" type="submit" form={form} loading={saving} loadingMessage="Saving">Save note</Button>
          </PopoverFooter>
        )}>
        <form id={form} noValidate onSubmit={(event) => void save(event)}>
          <TextInput label="Note" autoFocus value={note} onChange={(event) => setNote(event.target.value)} error={error} />
        </form>
      </Popover>
    </>
  )
}
