import type { ReactNode } from 'react'
import { useState } from 'react'
import { Button, Drawer } from '@joseebasanta/agentic-design-system'
import type { DrawerProps } from '@joseebasanta/agentic-design-system'

/** A drawer with the button that opens it, for stories that show one part. */
export function DrawerDemo({ children, button = 'Open drawer', initialOpen = false, onOpenChange, ...props }: Partial<DrawerProps> & { children: ReactNode; button?: string; initialOpen?: boolean }) {
  const [open, setOpen] = useState(initialOpen)
  return (
    <>
      <Button size="small" aria-haspopup="dialog" onClick={() => setOpen(true)}>{button}</Button>
      <Drawer {...props} open={open} onOpenChange={(next) => { onOpenChange?.(next); setOpen(next) }}>{children}</Drawer>
    </>
  )
}
