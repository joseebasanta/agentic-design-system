import { useId, useRef } from 'react'
import { Button } from '@joseebasanta/agentic-design-system'

export type DeleteWorkspaceDialogProps = {
  workspace: string
  /** Runs only after the person chooses the named destructive action. */
  onDelete: () => void
}

/**
 * Confirm irreversible, bulk or account-wide destruction.
 * - The entry point uses a supporting style (`error` + `stroke`); the final action names the resource.
 * - Cancel comes first, receives initial focus, and Escape cancels.
 * - Reset `returnValue` on open so an earlier confirmation is never reused as consent.
 */
export function DeleteWorkspaceDialog({ workspace, onDelete }: DeleteWorkspaceDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  return (
    <>
      <Button appearance="error" visualStyle="stroke" onClick={() => {
        if (!dialog.current) return
        dialog.current.returnValue = ''
        dialog.current.showModal()
      }}>
        Delete workspace
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        style={{ padding: 'var(--ads-spacing-24)', borderRadius: 'var(--ads-radius-16)', border: '1px solid var(--ads-color-stroke-soft-200)' }}
        onCancel={(event) => { event.preventDefault(); event.currentTarget.close('cancel') }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') { event.preventDefault(); event.currentTarget.close('cancel') }
        }}
        onClose={(event) => { if (event.currentTarget.returnValue === 'delete') onDelete() }}
      >
        <h2 id={titleId} className="ads-type-label-lg">Delete {workspace} workspace?</h2>
        <p id={descriptionId} className="ads-type-paragraph-sm">
          This permanently deletes {workspace} workspace and all its files. This cannot be undone.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ads-spacing-12)' }}>
          <Button appearance="neutral" visualStyle="stroke" onClick={() => dialog.current?.close('cancel')}>Cancel</Button>
          <Button appearance="error" onClick={() => dialog.current?.close('delete')}>Delete {workspace} workspace</Button>
        </div>
      </dialog>
    </>
  )
}
