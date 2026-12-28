import { ChartLegend, ChartLegendDot, ChartLegendItem } from '@joseebasanta/agentic-design-system'

interface BudgetChartProps {
  title: string
  months: { name: string; income: number; expenses: number; scheduled: number }[]
}

// One place for the name and color of each series, so the chart, the legend and the table agree.
const series = [
  { key: 'income', name: 'Income', color: 'blue', fill: 'var(--ads-color-state-information-base)' },
  { key: 'expenses', name: 'Expenses', color: 'orange', fill: 'var(--ads-color-state-warning-base)' },
  { key: 'scheduled', name: 'Scheduled', color: 'sky', fill: 'var(--ads-color-state-verified-base)' },
] as const

const dollars = (value: number) => `$${value.toLocaleString('en-US')}`
const cell = { paddingBlock: 'var(--ads-spacing-6)', paddingInline: 'var(--ads-spacing-6) 0', textAlign: 'end' } as const

/**
 * Bars for each month with their legend, and the same numbers in a table.
 * - The bars are hidden from screen readers. The table has every number, and helps everyone who
 *   cannot tell the colors apart.
 */
export function BudgetChart({ title, months }: BudgetChartProps) {
  const highest = Math.max(...months.flatMap((month) => series.map(({ key }) => month[key])))
  return (
    <figure aria-labelledby="budget-title" style={{ display: 'grid', gap: 'var(--ads-spacing-16)', margin: 0, inlineSize: 'min(100%, 30rem)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--ads-spacing-8)' }}>
        <h2 id="budget-title" className="ads-type-label-md" style={{ margin: 0, color: 'var(--ads-color-text-strong-950)' }}>{title}</h2>
        <ChartLegend aria-labelledby="budget-title">
          {series.map(({ key, name, color }) => <ChartLegendItem key={key} color={color}>{name}</ChartLegendItem>)}
        </ChartLegend>
      </div>
      <div aria-hidden="true" style={{ display: 'flex', justifyContent: 'space-around', blockSize: 120, borderBlockEnd: '1px solid var(--ads-color-stroke-soft-200)' }}>
        {months.map((month) => (
          <div key={month.name} style={{ display: 'flex', alignItems: 'flex-end', gap: 'var(--ads-spacing-2)' }}>
            {series.map(({ key, name, fill }) => (
              <div key={key} title={`${month.name}, ${name}: ${dollars(month[key])}`} style={{
                inlineSize: 12, blockSize: `${(month[key] / highest) * 100}%`, background: fill,
                borderRadius: 'var(--ads-radius-4) var(--ads-radius-4) 0 0',
                // High contrast mode would remove the color, and so the bar.
                forcedColorAdjust: 'none',
              }} />
            ))}
          </div>
        ))}
      </div>
      <table className="ads-type-paragraph-sm" style={{ inlineSize: '100%', borderCollapse: 'collapse', color: 'var(--ads-color-text-sub-600)' }}>
        <thead>
          <tr>
            <th scope="col" className="ads-type-label-sm" style={{ ...cell, paddingInline: 0, textAlign: 'start' }}>Series</th>
            {months.map(({ name }) => <th key={name} scope="col" className="ads-type-label-sm" style={cell}>{name}</th>)}
          </tr>
        </thead>
        <tbody>
          {series.map(({ key, name, color }) => (
            <tr key={key}>
              <th scope="row" className="ads-type-paragraph-sm" style={{ ...cell, paddingInline: 0, textAlign: 'start' }}><ChartLegendDot color={color} size={20} /> {name}</th>
              {months.map((month) => <td key={month.name} style={cell}>{dollars(month[key])}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
