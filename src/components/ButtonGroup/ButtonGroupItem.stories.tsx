import type { ComponentType } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { ButtonGroup, ButtonGroupItem, Icon } from '@joseebasanta/agentic-design-system'
import { buttonGroupItemDefaults } from './ButtonGroup.defaults'
import { buttonGroupSizes } from './ButtonGroup.contract'
import { argTableFromDefaults } from '../../storybook/argTable'
import './ButtonGroup.stories.css'

const defaultTables = argTableFromDefaults(buttonGroupItemDefaults)

const meta = {
  title: 'Components/ButtonGroup/ButtonGroupItem',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-buttongroupitem',
  component: ButtonGroupItem,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'actions'],
  parameters: { layout: 'padded' },
  args: {
    children: 'List view',
    leadingIcon: <Icon name="list-check" />,
    'aria-pressed': true,
    iconOnly: buttonGroupItemDefaults.iconOnly,
    disabled: buttonGroupItemDefaults.disabled,
    onClick: fn(),
  },
  argTypes: {
    children: { control: 'text' },
    'aria-pressed': { control: 'boolean' },
    'aria-expanded': { control: false },
    'aria-disabled': { control: false },
    leadingIcon: { control: false },
    trailingIcon: { control: false },
    iconOnly: { control: 'boolean', table: defaultTables.iconOnly },
    disabled: { control: 'boolean', table: defaultTables.disabled },
  },
  render: (args) => (
    <ButtonGroup aria-label="View">
      <ButtonGroupItem {...args} />
      <ButtonGroupItem aria-pressed={false} leadingIcon={<Icon name="layout-grid-line" />} onClick={fn()}>Grid view</ButtonGroupItem>
    </ButtonGroup>
  ),
} satisfies Meta<typeof ButtonGroupItem>
export default meta
type Story = StoryObj<typeof meta>

/** Always put it inside ButtonGroup, which sets the size and draws the border. */
export const Playground: Story = { tags: ['!manifest'] }

/** Several can be on at the same time, such as Bold and Italic. Each one has its own `aria-pressed`. */
export const TextStyle: Story = {
  name: 'Turn several on',
  parameters: { controls: { disable: true } },
  render: () => (
    <ButtonGroup aria-label="Text style">
      <ButtonGroupItem iconOnly leadingIcon={<Icon name="bold" />} aria-pressed onClick={fn()}>Bold</ButtonGroupItem>
      <ButtonGroupItem iconOnly leadingIcon={<Icon name="italic" />} aria-pressed onClick={fn()}>Italic</ButtonGroupItem>
      <ButtonGroupItem iconOnly leadingIcon={<Icon name="underline" />} aria-pressed={false} onClick={fn()}>Underline</ButtonGroupItem>
    </ButtonGroup>
  ),
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

export const StateMatrix: Story = {
  name: 'Figma Matrix · states, sizes and icons',
  tags: ['test-only', '!manifest'],
  parameters: { controls: { disable: true }, pseudo: { hover: '.button-group-story-hover', focusVisible: '.button-group-story-focus' } },
  render: () => <div className="button-group-story-stack">{buttonGroupSizes.map(size =>
    <div key={size} className="button-group-story-states">{(['default', 'hover', 'focus', 'active', 'disabled'] as const).map(state => {
      const shared = { className: `button-group-story-${state}`, 'aria-pressed': state === 'active', disabled: state === 'disabled', onClick: fn() }
      const left = <Icon name="arrow-left-s-line" />
      const right = <Icon name="arrow-right-s-line" />
      return <ButtonGroup key={state} size={size} aria-label={`${size}, ${state}`}>
        <ButtonGroupItem {...shared}>Button</ButtonGroupItem>
        <ButtonGroupItem {...shared} leadingIcon={left}>Button</ButtonGroupItem>
        <ButtonGroupItem {...shared} trailingIcon={right}>Button</ButtonGroupItem>
        <ButtonGroupItem {...shared} leadingIcon={left} trailingIcon={right}>Button</ButtonGroupItem>
        <ButtonGroupItem {...shared} iconOnly leadingIcon={<Icon name="arrow-down-s-line" />}>Button</ButtonGroupItem>
      </ButtonGroup>
    })}</div>)}</div>,
  play: async ({ canvasElement }) => {
    // Everything but the text, from Figma: padding, icons and gaps. The last one is the square.
    const figma = { small: [32, 56, 56, 72, 36], 'x-small': [28, 50, 50, 64, 32], '2x-small': [24, 40, 40, 48, 24] }
    for (const size of buttonGroupSizes) {
      const items = [...canvasElement.querySelector(`.ads-button-group--${size}`)!.querySelectorAll('button')]
      const widths = items.map(item => Math.round(item.getBoundingClientRect().width - (item.querySelector('.ads-button-group-item__label')?.getBoundingClientRect().width ?? 0)))
      await expect(widths).toEqual(figma[size])
    }
  },
}

export const Contract: Story = {
  name: 'Ignore props it does not have',
  tags: ['test-only', '!manifest'],
  parameters: { controls: { disable: true } },
  render: () => {
    const Untyped = ButtonGroupItem as unknown as ComponentType<Record<string, unknown>>
    return <ButtonGroup aria-label="Untyped code">
      <Untyped href="#somewhere" type="submit" selected loading size="large" onClick={fn()}>One</Untyped>
      <Untyped iconOnly onClick={fn()}>No icon</Untyped>
    </ButtonGroup>
  },
  play: async ({ canvas }) => {
    const one = canvas.getByRole('button', { name: 'One' })
    await expect(one).toHaveAttribute('type', 'button')
    for (const name of ['href', 'selected', 'loading', 'size']) await expect(one).not.toHaveAttribute(name)
    // Without an icon the text shows, so there is never an empty button.
    await expect(canvas.getByText('No icon').getBoundingClientRect().width).toBeGreaterThan(20)
  },
}
