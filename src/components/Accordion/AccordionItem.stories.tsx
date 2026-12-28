import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Accordion, AccordionItem, Icon } from '@joseebasanta/agentic-design-system'
import { accordionItemDefaults } from './Accordion.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import './Accordion.stories.css'

const defaultTables = argTableFromDefaults(accordionItemDefaults)

const meta = {
  title: 'Components/Accordion/AccordionItem',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-accordionitem',
  component: AccordionItem,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded' },
  args: {
    title: 'How do I reset my password?',
    children: 'Select "Forgot password?" on the sign-in page.',
    leadingIcon: <Icon name="lock-line" />,
    defaultOpen: accordionItemDefaults.defaultOpen,
    onOpenChange: fn(),
  },
  argTypes: {
    title: { control: 'text' },
    children: { control: 'text' },
    leadingIcon: { control: false },
    // Read once when the section first renders, so a live control would do nothing.
    defaultOpen: { control: false, table: defaultTables.defaultOpen },
    open: { control: false },
    onOpenChange: { control: false },
  },
  render: (args) => <div className="accordion-story-column"><Accordion><AccordionItem {...args} /></Accordion></div>,
} satisfies Meta<typeof AccordionItem>
export default meta
type Story = StoryObj<typeof meta>

/**
 * Always put it inside an Accordion, which sets the heading level and the side of the plus. Say
 * what is inside in the title, so people can decide without opening it.
 */
export const OneSection: Story = {
  name: 'One section',
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'How do I reset my password?' })
    await expect(button.querySelector('.ads-accordion-item__leading')).toHaveAttribute('aria-hidden', 'true')
    await userEvent.click(button)
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true)
    await expect(canvas.getByText(/Forgot password/)).toBeVisible()
    await userEvent.click(button)
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
  },
}
