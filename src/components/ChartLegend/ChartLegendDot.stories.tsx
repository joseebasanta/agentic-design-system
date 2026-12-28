import type { Meta, StoryObj } from '@storybook/react-vite'
import { ChartLegendDot } from '@joseebasanta/agentic-design-system'
import { chartLegendDotDefaults } from './ChartLegend.defaults'
import { chartLegendColors, chartLegendDotSizes } from './ChartLegend.contract'
import { argTableFromDefaults } from '../../storybook/argTable'
import './ChartLegend.stories.css'

const meta = {
  title: 'Components/ChartLegend/ChartLegendDot',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-chartlegenddot',
  component: ChartLegendDot,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded' },
  args: { color: 'blue', size: chartLegendDotDefaults.size },
  argTypes: {
    color: { control: 'select', options: chartLegendColors },
    size: { control: 'inline-radio', options: chartLegendDotSizes, table: argTableFromDefaults(chartLegendDotDefaults).size },
  },
} satisfies Meta<typeof ChartLegendDot>
export default meta
type Story = StoryObj<typeof meta>

/** In a tooltip or a table, before the name of the series. */
export const NextToAName: Story = {
  name: 'Next to a name',
  render: (args) => <div className="chart-legend-story-row ads-type-paragraph-sm" style={{ gap: 4 }}><ChartLegendDot {...args} />Income: $4,200</div>,
}
