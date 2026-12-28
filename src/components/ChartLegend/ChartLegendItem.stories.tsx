import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { ChartLegend, ChartLegendItem } from '@joseebasanta/agentic-design-system'
import { chartLegendDefaults } from './ChartLegend.defaults'
import { chartLegendColors } from './ChartLegend.contract'
import { argTableFromDefaults } from '../../storybook/argTable'

const meta = {
  title: 'Components/ChartLegend/ChartLegendItem',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-chartlegenditem',
  component: ChartLegendItem,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded' },
  args: { children: 'Income', color: 'blue', disabled: chartLegendDefaults.disabled },
  argTypes: {
    children: { control: 'text' },
    color: { control: 'select', options: chartLegendColors },
    disabled: { control: 'boolean', table: argTableFromDefaults(chartLegendDefaults).disabled },
  },
  render: (args) => <ChartLegend aria-label="Budget"><ChartLegendItem {...args} /></ChartLegend>,
} satisfies Meta<typeof ChartLegendItem>
export default meta
type Story = StoryObj<typeof meta>

/** One color with its name. Always inside a ChartLegend. */
export const OneSeries: Story = {
  name: 'One series',
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('listitem')).toHaveTextContent('Income')
  },
}
