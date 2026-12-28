import { useState } from 'react'
import { Button, Checkbox, Icon, LinkButton, Modal, ModalBody, ModalFooter, ModalHeader } from '@joseebasanta/agentic-design-system'

export type NotificationTopic = { id: string; label: string; description: string }
export type NotificationSettingsProps = {
  topics: NotificationTopic[]
  /** The ids that are on. */
  value: string[]
  onValueChange: (value: string[]) => void
}

/**
 * Change a few settings together.
 * - Nothing changes until people press "Save changes", so Cancel, Escape and a click outside all undo.
 * - `leadingContent` holds the less important action for the whole list.
 */
export function NotificationSettings({ topics, value, onValueChange }: NotificationSettingsProps) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(value)

  return (
    <>
      <Button size="small" appearance="neutral" visualStyle="stroke" aria-haspopup="dialog" onClick={() => { setDraft(value); setOpen(true) }}>
        Email settings
      </Button>
      <Modal open={open} onOpenChange={setOpen}>
        <ModalHeader title="Email settings" description="Choose what we write to you about." leadingIcon={<Icon name="notification-line" />} />
        <ModalBody>
          {topics.map(({ id, label, description }) => (
            <Checkbox key={id} label={label} description={description} checked={draft.includes(id)}
              onChange={(event) => setDraft(event.target.checked ? [...draft, id] : draft.filter((other) => other !== id))} />
          ))}
        </ModalBody>
        <ModalFooter leadingContent={<LinkButton appearance="neutral" underline="always" onClick={() => setDraft([])}>Turn all off</LinkButton>}>
          <Button size="small" appearance="neutral" visualStyle="stroke" onClick={() => setOpen(false)}>Cancel</Button>
          <Button size="small" onClick={() => { onValueChange(draft); setOpen(false) }}>Save changes</Button>
        </ModalFooter>
      </Modal>
    </>
  )
}
