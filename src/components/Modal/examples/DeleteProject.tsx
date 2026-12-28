import { useState } from 'react'
import { Button, ModalFooter, StatusModal } from '@joseebasanta/agentic-design-system'

export type DeleteProjectProps = {
  project: string
  files: number
  /** Return a rejected promise when it cannot be deleted. When it works, say so with a toast. */
  onDelete: () => Promise<void>
}

/**
 * Ask before something that cannot be undone.
 * - The title asks, the description says what is lost, and the button names what it does.
 * - Focus starts on Cancel, so pressing Enter too fast deletes nothing.
 * - While it runs, the modal stays. When it fails, the modal says so.
 */
export function DeleteProject({ project, files, onDelete }: DeleteProjectProps) {
  const [open, setOpen] = useState(false)
  const [state, setState] = useState<'asking' | 'deleting' | 'failed'>('asking')
  const deleting = state === 'deleting'

  async function remove() {
    setState('deleting')
    try {
      await onDelete()
      setOpen(false)
    } catch {
      setState('failed')
    }
  }

  return (
    <>
      <Button size="small" appearance="neutral" visualStyle="stroke" aria-haspopup="dialog" onClick={() => { setState('asking'); setOpen(true) }}>
        Delete project
      </Button>
      <StatusModal open={open} onOpenChange={(next) => { if (!deleting) setOpen(next) }} status="error" title={`Delete ${project}?`}
        description={state === 'failed'
          ? <span role="alert">Nothing is deleted yet. Check your connection and try again.</span>
          : `Its ${files} files are deleted too, for everyone. You can't undo this.`}>
        <ModalFooter>
          <Button size="small" appearance="neutral" visualStyle="stroke" autoFocus disabled={deleting} onClick={() => setOpen(false)}>Cancel</Button>
          <Button size="small" appearance="error" loading={deleting} loadingMessage="Deleting" onClick={() => void remove()}>
            {state === 'failed' ? 'Try again' : 'Delete project'}
          </Button>
        </ModalFooter>
      </StatusModal>
    </>
  )
}
