import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { PaymentIcon } from '@joseebasanta/agentic-design-system'
import { paymentCategories } from './KeyIcon.contract'
import { UpcomingBills } from './examples'

const meta = {
  title: 'Components/KeyIcon/PaymentIcon',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-paymenticon',
  component: PaymentIcon,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded' },
  args: { category: 'water' },
  argTypes: { category: { control: 'select', options: paymentCategories }, 'aria-label': { control: 'text' } },
} satisfies Meta<typeof PaymentIcon>
export default meta
type Story = StoryObj<typeof meta>

/** One kind of bill. Try every category to see its icon and color. */
export const OneCategory: Story = { name: 'One category' }

/** Bills to pay, with the icon before the name. Full code: `examples/UpcomingBills.tsx`. */
export const BillsToPay: Story = {
  name: 'Show the bills to pay',
  parameters: { controls: { disable: true } },
  render: () => <UpcomingBills bills={[
    { id: '1', category: 'rent', name: 'Rent', due: 'Due on January 1', amount: '$1,240.00' },
    { id: '2', category: 'electricity', name: 'Bright Energy', due: 'Due on January 4', amount: '$62.10' },
    { id: '3', category: 'internet', name: 'Home internet', due: 'Due on January 9', amount: '$39.00' },
    { id: '4', category: 'water', name: 'City Water', due: 'Due on January 12', amount: '$27.45' },
  ]} />,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4)
    await expect(canvas.queryByRole('img')).toBeNull()
  },
}
