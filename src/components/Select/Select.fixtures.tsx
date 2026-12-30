import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'

/** Opens the select inside once it is there, for stories and pictures that show the list. */
export function Opened({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    root.current?.querySelector<HTMLElement>('[role="combobox"][aria-expanded="false"]')?.click()
  }, [])
  return <div ref={root} className="select-story-field">{children}</div>
}
