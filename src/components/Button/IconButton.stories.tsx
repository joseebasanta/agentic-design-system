import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { IconButton, Icon } from '@joseebasanta/agentic-design-system'
import { buttonDefaults } from './Button.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import './Button.stories.css'

const buttonDefaultTables = argTableFromDefaults(buttonDefaults)
const copyIcon = <Icon name="file-copy-line" size={20} />

const meta = {
  title: 'Components/Button/IconButton',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-iconbutton',
  component: IconButton,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'stable', 'actions'],
  parameters: { layout: 'centered' },
  args: {
    icon: copyIcon,
    'aria-label': 'Copy link',
    appearance: 'neutral',
    visualStyle: 'ghost',
    size: 'medium',
    loading: false,
    loadingMessage: 'Copying link.',
    disabled: false,
    onClick: fn(),
  },
  argTypes: {
    icon: { control: false },
    'aria-label': { control: 'text' },
    children: { table: { disable: true }, control: false },
    appearance: { control: 'select', options: ['primary', 'neutral', 'error'], table: buttonDefaultTables.appearance },
    visualStyle: { control: 'select', options: ['filled', 'stroke', 'lighter', 'ghost'], table: buttonDefaultTables.visualStyle },
    size: { control: 'select', options: ['medium', 'small', 'x-small', '2x-small'], table: buttonDefaultTables.size },
    loading: { control: 'boolean', table: buttonDefaultTables.loading },
    loadingMessage: { control: 'text', table: buttonDefaultTables.loadingMessage },
    disabled: { control: 'boolean', table: buttonDefaultTables.disabled },
    type: { control: 'select', options: ['button', 'submit', 'reset'], table: buttonDefaultTables.type },
  },
} satisfies Meta<typeof IconButton>
export default meta
type Story = StoryObj<typeof meta>

/**
 * Name the action, not the picture: "Copy link", not "File icon". Use a familiar icon for a
 * frequent action. If the action needs explaining, use a Button with a label.
 */
export const NamedUtility: Story = {
  name: 'Name the action',
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Copy link' })
    await expect(button).toHaveAttribute('type', 'button')
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(args.onClick).toHaveBeenCalledOnce()
    await expect(button.querySelector('.ads-button__icon')).toHaveAttribute('aria-hidden', 'true')
  },
}

/**
 * Loading swaps the icon for a spinner and keeps the size, name and focus. It also blocks more
 * clicks. Report the result nearby.
 */
export const PendingUtility: Story = {
  name: 'Show progress',
  args: { loading: true },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Copy link' })
    await expect(button.getBoundingClientRect().width).toBe(40)
    await expect(button.getBoundingClientRect().height).toBe(40)
    await expect(button).toHaveAttribute('aria-busy', 'true')
    button.focus()
    await userEvent.keyboard('{Enter} ')
    await userEvent.click(button)
    await expect(args.onClick).not.toHaveBeenCalled()
    await expect(button).toHaveAccessibleName('Copy link')
  },
}
