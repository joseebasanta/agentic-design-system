import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { IconButton, Icon } from '@joseebasanta/agentic-design-system'
import { buttonDefaults } from './Button.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import './Button.stories.css'

const buttonDefaultTables = argTableFromDefaults(buttonDefaults)
const copyIcon = <Icon name="file-copy-line" size={20} />

const meta = {
  title: 'Components/IconButton',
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

export const NamedUtility: Story = {
  name: 'Name a compact utility action',
  parameters: { docs: { description: { story: 'Use a familiar glyph for a frequent compact action. Name it Copy link, not File copy icon. A tooltip can help recognition, but does not replace the accessible name. Use a labeled Button when the action or consequence needs explanation.' } } },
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

export const PendingUtility: Story = {
  name: 'Keep a pending icon action named and square',
  args: { loading: true },
  parameters: { docs: { description: { story: 'Loading replaces the glyph visually with a spinner while the accessible name remains Copy link. The button stays focusable and blocks activation. Announce the result in the owning flow.' } } },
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
