import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { ChartLegend, ChartLegendDot, ChartLegendItem } from '@joseebasanta/agentic-design-system'
import type { ChartLegendProps } from '@joseebasanta/agentic-design-system'
import {
  chartLegendColors, chartLegendDotSizes, getChartLegendDotIssues, getChartLegendIssues, getChartLegendItemIssues,
} from './ChartLegend.contract'
import { BudgetChart } from './examples'
import './ChartLegend.stories.css'

const meta = {
  title: 'Components/ChartLegend/ChartLegend',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-chartlegend',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'layout'],
  component: ChartLegend,
  parameters: { layout: 'padded' },
  args: {
    'aria-label': 'Hours',
    children: <>
      <ChartLegendItem color="blue">Active time</ChartLegendItem>
      <ChartLegendItem color="orange">Pause time</ChartLegendItem>
      <ChartLegendItem color="sky">Extra time</ChartLegendItem>
    </>,
  },
  argTypes: { children: { control: false }, 'aria-label': { control: 'text' } },
} satisfies Meta<ChartLegendProps>
export default meta
type Story = StoryObj<ChartLegendProps>
type Context = StoryContext<ChartLegendProps>

/** Three series. The items are in the same order as in the chart. */
export const Playground: Story = {
  tags: ['!manifest'],
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByRole('list', { name: 'Hours' })).toBeVisible()
    await expect(canvas.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Active time', 'Pause time', 'Extra time'])
  },
}

const gallery = { layout: 'padded', controls: { disable: true } }

/**
 * A chart with its legend, and the same numbers in a table for people who cannot see the chart or
 * tell the colors apart. Full code: `examples/BudgetChart.tsx`.
 */
export const ExplainAChart: Story = {
  name: 'Explain the colors of a chart',
  parameters: gallery,
  render: () => <BudgetChart title="Budget overview" months={[
    { name: 'Sep', income: 4200, expenses: 3100, scheduled: 600 },
    { name: 'Oct', income: 4350, expenses: 2800, scheduled: 750 },
    { name: 'Nov', income: 4100, expenses: 3600, scheduled: 400 },
    { name: 'Dec', income: 5200, expenses: 4400, scheduled: 900 },
  ]} />,
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByRole('list', { name: 'Budget overview' })).toBeVisible()
    await expect(canvas.getByRole('rowheader', { name: 'Expenses' })).toBeVisible()
    await expect(canvas.getByRole('cell', { name: '$4,400' })).toBeVisible()
  },
}

/** While a chart has no data, `disabled` keeps the names, so people know what will be there. */
export const NoDataYet: Story = {
  name: 'Show a chart without data',
  parameters: gallery,
  render: () => <ChartLegend aria-label="Hours">
    <ChartLegendItem color="blue" disabled>Active time</ChartLegendItem>
    <ChartLegendItem color="orange" disabled>Pause time</ChartLegendItem>
  </ChartLegend>,
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

export const Matrix: Story = {
  name: 'Figma Matrix · colors and sizes',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <>
    {(['light', 'dark'] as const).map((mode) => <div key={mode} className="chart-legend-story-surface" data-color-scope="" data-color-mode={mode}>
      <div className="chart-legend-story-stack">
        <ChartLegend aria-label={`Colors, ${mode}`} style={{ inlineSize: 480 }}>
          {chartLegendColors.map((color) => <ChartLegendItem key={color} color={color}>Legends</ChartLegendItem>)}
          <ChartLegendItem color="blue" disabled>Legends</ChartLegendItem>
        </ChartLegend>
        {chartLegendDotSizes.map((size) => <div key={size} className="chart-legend-story-row">
          {chartLegendColors.map((color) => <ChartLegendDot key={color} {...{ size, color }} />)}
        </div>)}
      </div>
    </div>)}
  </>,
  play: async ({ canvasElement }: Context) => {
    const [first, second] = canvasElement.querySelectorAll('.ads-chart-legend__item')
    const [box, dot, text] = [first, ...first.children].map((node) => node.getBoundingClientRect())
    await expect([box.height, dot.width, dot.height, text.left - dot.right, second.getBoundingClientRect().left - box.right].map(Math.round)).toEqual([16, 16, 16, 4, 16])
    const colors = chartLegendColors.map((color) => getComputedStyle(canvasElement.querySelector(`.ads-chart-legend-dot--${color}`)!, '::before').backgroundColor)
    await expect(new Set(colors).size).toBe(chartLegendColors.length)
    await expect(canvasElement.querySelector('.ads-chart-legend-dot--20')!.getBoundingClientRect().width).toBe(20)
  },
}

export const LongText: Story = {
  name: 'Test · little room',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="chart-legend-story-narrow"><ChartLegend aria-label="Countries">
    <ChartLegendItem color="blue">Bosnia and Herzegovina, and other countries</ChartLegendItem>
    <ChartLegendItem color="orange">Spain</ChartLegendItem>
  </ChartLegend></div>,
  play: async ({ canvasElement }: Context) => {
    const list = canvasElement.querySelector('.ads-chart-legend')!
    await expect(list.scrollWidth).toBeLessThanOrEqual(160)
    // The dot stays next to the first line.
    await expect(list.querySelector('.ads-chart-legend-dot')!.getBoundingClientRect().top).toBe(list.getBoundingClientRect().top)
  },
}

export const Contract: Story = {
  name: 'Test · warnings',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <ChartLegendDot data-testid="dot" color={'brown' as 'gray'} />,
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByTestId('dot')).toHaveClass('ads-chart-legend-dot--gray')
    await expect(getChartLegendIssues({ 'aria-labelledby': 'title' })).toEqual([])
    await expect(getChartLegendIssues({})).toHaveLength(1)
    await expect(getChartLegendItemIssues({ children: 'Income', color: 'blue' })).toEqual([])
    await expect(getChartLegendItemIssues({ children: ' ', color: 'brown', onClick: fn() })).toHaveLength(3)
    await expect(getChartLegendDotIssues({ color: 'teal', size: 12 })).toHaveLength(1)
  },
}
