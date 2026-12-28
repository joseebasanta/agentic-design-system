import type { ReactNode } from 'react'
import { useState } from 'react'
import { Button, Modal, StatusModal } from '@joseebasanta/agentic-design-system'
import type { ModalProps, StatusModalProps } from '@joseebasanta/agentic-design-system'

type Demo<Props> = Omit<Props, 'open' | 'onOpenChange'> & {
  children: ReactNode; button?: string; initialOpen?: boolean; onOpenChange?: (open: boolean) => void
}

function useDemo(initialOpen: boolean, button: string, onOpenChange?: (open: boolean) => void) {
  const [open, setOpen] = useState(initialOpen)
  return {
    trigger: <Button size="small" aria-haspopup="dialog" onClick={() => setOpen(true)}>{button}</Button>,
    state: { open, onOpenChange: (next: boolean) => { onOpenChange?.(next); setOpen(next) } },
  }
}

/** A modal with the button that opens it, for stories that show one part. */
export function ModalDemo({ children, button = 'Open modal', initialOpen = false, onOpenChange, ...props }: Demo<ModalProps>) {
  const { trigger, state } = useDemo(initialOpen, button, onOpenChange)
  return <>{trigger}<Modal {...props} {...state}>{children}</Modal></>
}

export function StatusModalDemo({ children, button = 'Open modal', initialOpen = false, onOpenChange, ...props }: Demo<StatusModalProps>) {
  const { trigger, state } = useDemo(initialOpen, button, onOpenChange)
  return <>{trigger}<StatusModal {...props} {...state}>{children}</StatusModal></>
}
