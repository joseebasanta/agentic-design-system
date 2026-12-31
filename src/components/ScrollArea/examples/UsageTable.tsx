import { ScrollArea } from '@joseebasanta/agentic-design-system'

export interface UsageRow { model: string; requests: string; input: string; output: string; errors: string; cost: string }

const columns = [['requests', 'Requests'], ['input', 'Input tokens'], ['output', 'Output tokens'], ['errors', 'Errors'], ['cost', 'Cost']] as const
const cell = { padding: 'var(--ads-spacing-12) var(--ads-spacing-16)', whiteSpace: 'nowrap' } as const
const row = { borderBlockStart: '1px solid var(--ads-color-stroke-soft-200)' } as const

/** A table that is wider than a phone. The page stays still, and the table moves sideways. */
export function UsageTable({ rows }: { rows: UsageRow[] }) {
  return (
    <ScrollArea aria-label="Usage by model" size="small"
      style={{
        border: '1px solid var(--ads-color-stroke-soft-200)', borderRadius: 'var(--ads-radius-12)',
        background: 'var(--ads-color-bg-white-0)', color: 'var(--ads-color-text-strong-950)',
      }}>
      <table style={{ inlineSize: '100%', borderCollapse: 'collapse' }}>
        <thead className="ads-type-label-sm">
          <tr>
            <th scope="col" style={{ ...cell, textAlign: 'start' }}>Model</th>
            {columns.map(([key, label]) => <th key={key} scope="col" style={{ ...cell, textAlign: 'end' }}>{label}</th>)}
          </tr>
        </thead>
        <tbody className="ads-type-paragraph-sm">
          {rows.map(usage => (
            <tr key={usage.model} style={row}>
              <th scope="row" style={{ ...cell, textAlign: 'start', fontWeight: 'inherit' }}>{usage.model}</th>
              {columns.map(([key]) => <td key={key} style={{ ...cell, textAlign: 'end' }}>{usage[key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollArea>
  )
}
