import { useRef, useState } from 'react'
import { CompactButton, Icon } from '@joseebasanta/agentic-design-system'

export type AttachmentListProps = {
  /** File names, each one unique. */
  files: string[]
}

/**
 * Files with a remove button in each row.
 * - Each name includes the file, so a screen reader hears "Remove brief.pdf", not "Remove" three times.
 * - Removing a row also removes the focused button, so focus moves to the next one, or to the title.
 */
export function AttachmentList({ files }: AttachmentListProps) {
  const [items, setItems] = useState(files)
  const title = useRef<HTMLHeadingElement>(null)
  const list = useRef<HTMLUListElement>(null)

  function remove(index: number) {
    const buttons = list.current?.querySelectorAll('button')
    const next = buttons?.[index + 1] ?? buttons?.[index - 1] ?? title.current
    next?.focus()
    setItems(items.filter((_, position) => position !== index))
  }

  return (
    <section aria-labelledby="attachments-title" style={{ inlineSize: 'min(100%, 20rem)', color: 'var(--ads-color-text-strong-950)' }}>
      <h3 ref={title} id="attachments-title" tabIndex={-1} className="ads-type-label-md" style={{ margin: 0 }}>
        Attachments ({items.length})
      </h3>
      <ul ref={list} style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        {items.map((file, index) => (
          <li key={file} className="ads-type-paragraph-sm"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--ads-spacing-8)', paddingBlock: 'var(--ads-spacing-8)' }}>
            {file}
            <CompactButton icon={<Icon name="close-line" />} aria-label={`Remove ${file}`} onClick={() => remove(index)} />
          </li>
        ))}
      </ul>
    </section>
  )
}
