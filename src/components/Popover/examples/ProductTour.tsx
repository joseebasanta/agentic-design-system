import { useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { Button, Popover, PopoverFooter } from '@joseebasanta/agentic-design-system'
import type { PopoverAlign, PopoverSide } from '@joseebasanta/agentic-design-system'

export type TourStep = {
  /** The part of the page this step is about. */
  target: RefObject<HTMLElement | null>
  title: string
  description: string
  icon?: ReactNode
  side?: PopoverSide
  align?: PopoverAlign
}

export type ProductTourProps = {
  /** Two to four steps. People leave longer tours. */
  steps: TourStep[]
  /** `finished` is `false` when people closed the tour early. Save it, so the tour does not come back. */
  onEnd: (finished: boolean) => void
}

/**
 * Show people around, one step at a time.
 * - One Popover for all steps. A new `anchor` moves it, and screen readers say the new title.
 * - A click outside does not end the tour. The close button and Escape do, at every step.
 * - `autoFocus` on the main button, so people can go through the tour with Enter.
 */
export function ProductTour({ steps, onEnd }: ProductTourProps) {
  const [index, setIndex] = useState(0)
  const step = steps[index]
  if (!step) return null
  const last = index === steps.length - 1

  return (
    <Popover open onOpenChange={() => onEnd(false)} dismissOnOutsideClick={false} dismissLabel="End the tour"
      anchor={step.target} side={step.side} align={step.align}
      leadingIcon={step.icon} title={step.title} description={step.description}
      footer={(
        <PopoverFooter leadingContent={`Step ${index + 1} of ${steps.length}`}>
          {index > 0 && <Button size="small" appearance="neutral" visualStyle="stroke" onClick={() => setIndex(index - 1)}>Back</Button>}
          <Button size="small" autoFocus onClick={() => (last ? onEnd(true) : setIndex(index + 1))}>{last ? 'Done' : 'Next'}</Button>
        </PopoverFooter>
      )} />
  )
}
