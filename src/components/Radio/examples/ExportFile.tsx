import type { FormEvent } from 'react'
import { Badge, Button, LinkButton, Radio, RadioGroup } from '@joseebasanta/agentic-design-system'

/**
 * A form that reads the answer when it is sent, without state.
 * - The most common answer is chosen at the start.
 * - The link is outside the option, so a click on it does not choose anything.
 */
export function ExportFile({ onExport }: { onExport: (format: string) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onExport(String(new FormData(event.currentTarget).get('format')))
  }

  return (
    <form onSubmit={submit} style={{ display: 'grid', justifyItems: 'start', gap: 'var(--ads-spacing-24)' }}>
      <RadioGroup label="File format" description="You get all the rows you can see now." name="format" defaultValue="csv">
        <Radio value="csv" label="CSV" sublabel="(For spreadsheets)" />
        <Radio value="pdf" label="PDF" sublabel="(To print or share)" />
        <Radio value="json" label="JSON" sublabel="(For developers)" badge={<Badge size="small" color="blue">New</Badge>}
          actions={<LinkButton size="small" href="/docs/export">See the fields</LinkButton>} />
      </RadioGroup>
      <Button type="submit" size="small">Export</Button>
    </form>
  )
}
