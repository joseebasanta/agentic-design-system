import { useRef, useState } from 'react'
import { CompactButton, Icon, LinkButton, Popover } from '@joseebasanta/agentic-design-system'

export type ExplainMetricProps = {
  /** Name of the number, such as "Churn rate". */
  name: string
  /** What it means, in one to three lines. */
  meaning: string
  /** Page with the whole explanation. */
  href: string
}

/**
 * Explain a word where people read it, only when they ask.
 * - The button says what it explains: "About churn rate", not "Info".
 * - It opens on click, so it also works on a phone and with the keyboard.
 */
export function ExplainMetric({ name, meaning, href }: ExplainMetricProps) {
  const button = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)

  return (
    <>
      <CompactButton ref={button} aria-label={`About ${name.toLowerCase()}`} icon={<Icon name="information-line" />} visualStyle="ghost"
        aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)} />
      <Popover anchor={button} open={open} onOpenChange={setOpen} side="top" align="center" title={name} description={meaning}>
        <LinkButton href={href}>How we calculate it</LinkButton>
      </Popover>
    </>
  )
}
