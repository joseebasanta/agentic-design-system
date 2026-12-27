import type { ReactNode } from 'react'
import { useRef, useState } from 'react'
import { Button, Dropdown } from '@joseebasanta/agentic-design-system'
import type { DropdownProps } from '@joseebasanta/agentic-design-system'

/** A menu with its button, for stories that show one part. */
export function DropdownDemo({ children, button = 'Open menu', initialOpen = false, onOpenChange, ...props }: Partial<DropdownProps> & { children: ReactNode; button?: string; initialOpen?: boolean }) {
  const anchor = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(initialOpen)
  function change(next: boolean) {
    onOpenChange?.(next)
    setOpen(next)
  }
  return (
    <>
      <Button ref={anchor} size="small" appearance="neutral" visualStyle="stroke" aria-haspopup="menu" aria-expanded={open} onClick={() => change(!open)}>{button}</Button>
      <Dropdown {...props} anchor={anchor} open={open} onOpenChange={change}>{children}</Dropdown>
    </>
  )
}
