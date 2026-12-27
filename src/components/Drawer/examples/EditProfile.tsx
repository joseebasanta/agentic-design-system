import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  Alert, Button, Drawer, DrawerBody, DrawerFooter, DrawerHeader, DrawerSection, TextInput,
} from '@joseebasanta/agentic-design-system'

export type Profile = { name: string; role: string; email: string }
export type EditProfileProps = {
  profile: Profile
  /** Return a rejected promise when it cannot be saved. */
  onSave: (profile: Profile) => Promise<void>
}

/**
 * A short form. The page stays behind, so people keep their place.
 * - The `<form>` holds the body and the footer, so Enter and the button both save.
 * - Closing with changes asks first. `onOpenChange` only asks to close, so the drawer waits.
 * - Messages go inside the drawer. A toast would be under it.
 */
export function EditProfile({ profile, onSave }: EditProfileProps) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(profile)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<'leave' | 'failed'>()
  const [checked, setChecked] = useState(false)
  const changed = (Object.keys(profile) as (keyof Profile)[]).some((key) => draft[key] !== profile[key])

  function start() {
    setDraft(profile)
    setMessage(undefined)
    setChecked(false)
    setOpen(true)
  }
  function askToClose() {
    if (saving) return
    if (changed) setMessage('leave')
    else setOpen(false)
  }
  async function save(event: FormEvent) {
    event.preventDefault()
    setChecked(true)
    if (!draft.name.trim() || saving) return
    setSaving(true)
    try {
      await onSave(draft)
      setOpen(false)
    } catch {
      setMessage('failed')
    }
    setSaving(false)
  }
  const field = (key: keyof Profile) => ({
    value: draft[key],
    onChange: (event: { target: { value: string } }) => setDraft({ ...draft, [key]: event.target.value }),
  })

  return (
    <>
      <Button appearance="neutral" visualStyle="stroke" size="small" aria-haspopup="dialog" onClick={start}>Edit profile</Button>
      <Drawer open={open} onOpenChange={askToClose}>
        <DrawerHeader title="Edit profile" description="Your team can see this information." />
        <form noValidate onSubmit={(event) => void save(event)}>
          <DrawerBody>
            <DrawerSection>
              <div style={{ display: 'grid', gap: 'var(--ads-spacing-16)' }}>
                {message === 'failed' && <Alert status="error" announce>Your changes are not saved. Check your connection and try again.</Alert>}
                {message === 'leave' && (
                  <Alert status="warning" announce actions={<Button appearance="neutral" visualStyle="stroke" size="x-small" onClick={() => setOpen(false)}>Discard changes</Button>}>
                    You have changes that are not saved.
                  </Alert>
                )}
                <TextInput label="Full name" autoComplete="name" required autoFocus
                  error={checked && !draft.name.trim() ? 'Enter your name.' : undefined} {...field('name')} />
                <TextInput label="Role" sublabel="(Optional)" autoComplete="organization-title" {...field('role')} />
                <TextInput label="Email" type="email" autoComplete="email" {...field('email')} />
              </div>
            </DrawerSection>
          </DrawerBody>
          <DrawerFooter>
            <Button appearance="neutral" visualStyle="stroke" onClick={askToClose}>Cancel</Button>
            <Button type="submit" loading={saving} loadingMessage="Saving">Save changes</Button>
          </DrawerFooter>
        </form>
      </Drawer>
    </>
  )
}
