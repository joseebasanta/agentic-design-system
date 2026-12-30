import { useLayoutEffect, useRef } from 'react'
import { ScrollArea } from '@joseebasanta/agentic-design-system'

/** The log of an agent. It follows new lines, unless someone scrolled up to read. */
export function AgentLog({ lines }: { lines: string[] }) {
  const area = useRef<HTMLDivElement>(null)
  const follows = useRef(true)

  useLayoutEffect(() => {
    if (follows.current) area.current!.scrollTop = area.current!.scrollHeight
  }, [lines])

  return (
    <ScrollArea ref={area} aria-label="Agent log" maxHeight={240} size="x-small" visualStyle="lighter"
      onScroll={({ currentTarget: { scrollHeight, scrollTop, clientHeight } }) => {
        follows.current = scrollHeight - scrollTop - clientHeight < 8
      }}
      style={{
        border: '1px solid var(--ads-color-stroke-soft-200)', borderRadius: 'var(--ads-radius-12)',
        background: 'var(--ads-color-bg-white-0)', color: 'var(--ads-color-text-strong-950)',
      }}>
      <pre style={{ margin: 0, padding: 'var(--ads-spacing-12)', fontSize: 12, lineHeight: '20px' }}>{lines.join('\n')}</pre>
    </ScrollArea>
  )
}
