import { useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Button, Icon, Popover } from '@joseebasanta/agentic-design-system'
import type { PopoverProps } from '@joseebasanta/agentic-design-system'
import { ProductTour } from './examples'

type Demo = Omit<PopoverProps, 'open' | 'onOpenChange' | 'anchor'> & {
  button?: string; initialOpen?: boolean; onOpenChange?: (open: boolean) => void; at?: CSSProperties; before?: ReactNode; after?: ReactNode
}

/** A popover with the button that opens it. `at` puts the button on a fixed place. */
export function PopoverDemo({ button = 'Open popover', initialOpen = false, onOpenChange, at, before, after, ...props }: Demo) {
  const anchor = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(initialOpen)
  return (
    <div className={at ? 'popover-story-spot' : undefined} style={at}>
      {before}
      <Button ref={anchor} size="small" appearance="neutral" visualStyle="stroke" aria-haspopup="dialog" aria-expanded={open}
        onClick={() => { onOpenChange?.(!open); setOpen(!open) }}>{button}</Button>
      <Popover {...props} anchor={anchor} open={open} onOpenChange={(next) => { onOpenChange?.(next); setOpen(next) }} />
      {after}
    </div>
  )
}

/** A small product page for the tour. */
export function TourPage({ onEnd }: { onEnd: (finished: boolean) => void }) {
  const search = useRef<HTMLButtonElement>(null)
  const boards = useRef<HTMLAnchorElement>(null)
  const invite = useRef<HTMLButtonElement>(null)
  const [running, setRunning] = useState(false)
  return (
    <div className="popover-story-app">
      <nav aria-label="Main" className="popover-story-nav ads-type-label-sm">
        <a href="#home">Home</a>
        <a ref={boards} href="#boards">Boards</a>
        <a href="#reports">Reports</a>
      </nav>
      <div className="popover-story-bar">
        <Button ref={search} size="small" appearance="neutral" visualStyle="stroke" leadingIcon={<Icon name="search-2-line" />}>Search</Button>
        <div>
          <Button size="small" appearance="neutral" visualStyle="ghost" onClick={() => setRunning(true)}>Show me around</Button>
          <Button ref={invite} size="small" appearance="neutral" visualStyle="stroke">Invite</Button>
        </div>
      </div>
      {running && <ProductTour onEnd={(finished) => { setRunning(false); onEnd(finished) }} steps={[
        { target: boards, title: 'Your boards live here', description: 'Everything your team works on, newest first.', icon: <Icon name="layout-grid-line" />, side: 'end' },
        { target: search, title: 'Find anything', description: 'Search boards, notes and people. The shortcut is ⌘K.', icon: <Icon name="search-eye-line" /> },
        { target: invite, title: 'Work together', description: 'Invite your team. They see the same boards as you.', icon: <Icon name="user-add-line" />, align: 'end' },
      ]} />}
    </div>
  )
}
