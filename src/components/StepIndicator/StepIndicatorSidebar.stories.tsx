import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor } from 'storybook/test'
import { Button, Icon, StepIndicatorItem, StepIndicatorSidebar } from '@joseebasanta/agentic-design-system'
import { stepIndicatorSidebarHeadingLevels } from './StepIndicator.contract'
import { stepIndicatorSidebarDefaults } from './StepIndicator.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { SendMoney } from './examples'
import './StepIndicator.stories.css'

const defaultTables = argTableFromDefaults(stepIndicatorSidebarDefaults)

const meta = {
  title: 'Components/StepIndicator/StepIndicatorSidebar',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-stepindicatorsidebar',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'actions'],
  component: StepIndicatorSidebar,
  parameters: { layout: 'padded' },
  args: {
    title: 'Send money',
    step: 1,
    headingLevel: stepIndicatorSidebarDefaults.headingLevel,
    completedLabel: stepIndicatorSidebarDefaults.completedLabel,
  },
  argTypes: {
    step: { control: { type: 'number', min: 1, max: 5 } },
    headingLevel: { control: 'select', options: stepIndicatorSidebarHeadingLevels, table: defaultTables.headingLevel },
    completedLabel: { control: 'text', table: defaultTables.completedLabel },
    children: { control: false }, footer: { control: false }, ref: { control: false },
  },
} satisfies Meta<typeof StepIndicatorSidebar>
export default meta
type Story = StoryObj<typeof meta>

const items = ['Recipient selection', 'Method and details', 'Source and amount', 'Transfer summary']
  .map((name) => <StepIndicatorItem key={name}>{name}</StepIndicatorItem>)

/** Change `step` from 1 to 5. With 5, everything is done. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => <StepIndicatorSidebar {...args}>{items}</StepIndicatorSidebar>,
}

const sent = fn()

/**
 * Put it next to a longer form. People go back without losing their answers or their checks, and the
 * focus moves to the title of the new step. Copy `examples/SendMoney.tsx`: it is an example, not a
 * package export.
 */
export const Flow: Story = {
  name: 'Send money in three steps',
  parameters: { controls: { disable: true } },
  render: () => <SendMoney onSend={sent} onContact={fn()} />,
  play: async ({ canvas, userEvent }) => {
    sent.mockClear()
    const list = canvas.getByRole('list', { name: 'Send money' })
    const current = () => list.querySelector('[aria-current]')?.textContent
    await expect(canvas.getByRole('heading', { level: 1 })).not.toHaveFocus()
    await userEvent.type(canvas.getByRole('textbox'), 'Emma Wright{Enter}')
    await waitFor(() => expect(canvas.getByRole('heading', { level: 1 })).toHaveFocus())
    await expect(current()).toBe('2Amount')
    await userEvent.type(canvas.getByRole('textbox'), '250{Enter}')
    await expect(current()).toBe('3Summary')
    // Going back keeps the answer, and the checks of the other steps.
    await userEvent.click(canvas.getByRole('button', { name: '1 Recipient completed' }))
    await expect(canvas.getByRole('textbox')).toHaveValue('Emma Wright')
    await expect(canvas.getByRole('button', { name: '2 Amount completed' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: '3 Summary' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    await expect(sent).toHaveBeenCalledWith({ recipient: 'Emma Wright', amount: '250' })
    await expect(current()).toBeUndefined()
    await expect(list.querySelectorAll('.ads-step-indicator-item--completed')).toHaveLength(3)
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

export const Panel: Story = {
  name: 'Figma · full height with help',
  tags: ['test-only', '!manifest'],
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', blockSize: 884 }}>
      <StepIndicatorSidebar title="Transfer sequence" step={1} footer={<>
        <p className="ads-type-paragraph-sm" style={{ margin: 0, textAlign: 'center' }}>Having trouble with transfer?</p>
        <Button appearance="neutral" visualStyle="stroke" leadingIcon={<Icon name="headphone-line" />}>Contact</Button>
        <p className="ads-type-paragraph-xs" style={{ margin: 0, textAlign: 'center' }}>© 2023 Apex Financial</p>
      </>}>{items}</StepIndicatorSidebar>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const panel = canvasElement.querySelector('.ads-step-indicator-sidebar')!.getBoundingClientRect()
    await expect([panel.width, panel.height]).toEqual([264, 884])
    const title = canvas.getByRole('heading', { level: 2, name: 'Transfer sequence' }).getBoundingClientRect()
    const list = canvas.getByRole('list', { name: 'Transfer sequence' }).getBoundingClientRect()
    await expect([title.top - panel.top, list.top - panel.top, list.left - panel.left, list.width]).toEqual([20, 48, 16, 232])
    const footer = canvasElement.querySelector('.ads-step-indicator-sidebar__footer')!.getBoundingClientRect()
    await expect(panel.bottom - footer.bottom).toBe(16)
  },
}
