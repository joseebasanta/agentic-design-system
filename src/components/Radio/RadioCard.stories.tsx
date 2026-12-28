import type { ComponentType } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Avatar, Badge, Icon, RadioCard, RadioGroup } from '@joseebasanta/agentic-design-system'
import { radioCardDefaults } from './Radio.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { people } from '../Avatar/Avatar.fixtures'
import { ChoosePlan } from './examples'
import './Radio.stories.css'

const defaultTables = argTableFromDefaults(radioCardDefaults)

const meta = {
  title: 'Components/Radio/RadioCard',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-radiocard',
  component: RadioCard,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  parameters: { layout: 'padded' },
  args: {
    value: 'team',
    label: 'Team',
    sublabel: '$12 / month',
    description: 'Up to 20 people and all projects.',
    leadingIcon: <Icon name="team-line" />,
    disabled: radioCardDefaults.disabled,
  },
  argTypes: {
    leadingIcon: { control: false },
    media: { control: false },
    badge: { control: false },
    disabled: { control: 'boolean', table: defaultTables.disabled },
  },
} satisfies Meta<typeof RadioCard>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { controls: { disable: true } }

/** Try every prop on the first card. The cards fill the group. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => (
    <RadioGroup label="Plan" defaultValue="team" className="radio-story-card">
      <RadioCard {...args} />
      <RadioCard value="company" label="Company" sublabel="$30 / month" description="No limits, and help by phone." leadingIcon={<Icon name="building-line" />} />
    </RadioGroup>
  ),
}

/**
 * Options that people compare. Every card has an icon, a price and one sentence, in the same order.
 * Copy `examples/ChoosePlan.tsx`: it is an example, not a package export.
 */
export const Plans: Story = {
  name: 'Choose a plan',
  parameters: gallery,
  render: () => <ChoosePlan />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('radio', { name: 'Starter Free' })).toBeChecked()
    const team = canvas.getByRole('radio', { name: 'Team $12 / month Popular' })
    await expect(team).toHaveAccessibleDescription('Up to 20 people and all projects.')
    // Anywhere on the card chooses it, also the description.
    await userEvent.click(canvas.getByText('Up to 20 people and all projects.'))
    await expect(team).toBeChecked()
    await expect(canvas.getByRole('status')).toHaveTextContent('You pay $12 each month.')
    await userEvent.keyboard('{ArrowDown}')
    await expect(canvas.getByRole('radio', { name: /^Company/ })).toBeChecked()
  },
}

/** Use `media` for a face or a logo. Say in the description why somebody cannot be chosen. */
export const Person: Story = {
  name: 'Choose a person',
  parameters: gallery,
  render: () => (
    <RadioGroup label="New owner of this workspace" description="You stay as an admin." defaultValue="sophia" className="radio-story-card">
      <RadioCard value="sophia" label="Sophia Williams" description="Admin" media={<Avatar size={40} name="Sophia Williams" color="yellow" />} />
      <RadioCard value="arthur" label="Arthur Taylor" description="Admin" media={<Avatar size={40} name="Arthur Taylor" color="blue" />} />
      <RadioCard value="wei" label="Wei Chen" description="Guests cannot own a workspace." media={<Avatar size={40} name="Wei Chen" color="gray" />} disabled />
    </RadioGroup>
  ),
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole('img')).toBeNull()
    const wei = canvas.getByRole('radio', { name: 'Wei Chen' })
    await expect(wei).toBeDisabled()
    await expect(wei).toHaveAccessibleDescription('Guests cannot own a workspace.')
    await userEvent.click(canvas.getByText('Arthur Taylor'))
    // The arrow keys skip it.
    await userEvent.keyboard('{ArrowDown}')
    await expect(canvas.getByRole('radio', { name: 'Sophia Williams' })).toBeChecked()
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const shared = {
  label: 'Label',
  sublabel: '(Sublabel)',
  badge: <Badge size="small" color="blue" visualStyle="light">New</Badge>,
  description: 'Insert the radio description here.',
}
const icon = <Icon name="user-6-line" />
const avatar = <Avatar size={40} name={people[0].name} src={people[0].photo} />
// Stand-ins for a payment logo (32 x 24) and a brand logo (40 x 40).
const paymentLogo = <svg width="32" height="24" viewBox="0 0 32 24"><rect width="32" height="24" rx="4" fill="#252525" /><circle cx="13" cy="12" r="6" fill="#eb001b" /><circle cx="20" cy="12" r="6" fill="#f79e1b" /></svg>
const brandLogo = <svg width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#1fc16b" /><path d="M12 21h16" stroke="#fff" strokeWidth="4" /></svg>
const states = ['default', 'hover', 'checked', 'focus', 'disabled', 'disabled-checked'] as const

/** Hover and focus are forced for review. The last row has the other pictures and the shortest card. */
export const StateMatrix: Story = {
  name: 'Figma Matrix · types and states',
  tags: ['test-only', '!manifest'],
  parameters: {
    ...gallery,
    pseudo: { hover: '.radio-story-hover', focusVisible: '.radio-story-focus .ads-radio__input' },
  },
  render: () => <div className="radio-story-cards">
    {states.flatMap((state) => [
      { type: 'basic', picture: {} }, { type: 'icon', picture: { leadingIcon: icon } }, { type: 'avatar', picture: { media: avatar } },
    ].map(({ type, picture }) => (
      <RadioGroup key={`${state}-${type}`} aria-label={`${state} ${type}`} defaultValue={state.endsWith('checked') ? 'a' : undefined}>
        <RadioCard value="a" {...shared} {...picture} className={`radio-story-${state}`} disabled={state.startsWith('disabled')} />
      </RadioGroup>
    )))}
    <RadioGroup aria-label="Payment logo"><RadioCard value="a" {...shared} media={paymentLogo} /></RadioGroup>
    <RadioGroup aria-label="Brand logo"><RadioCard value="a" {...shared} media={brandLogo} /></RadioGroup>
    <RadioGroup aria-label="Short"><RadioCard value="a" label="Only a label" /></RadioGroup>
  </div>,
  play: async ({ canvasElement }) => {
    const cards = [...canvasElement.querySelectorAll<HTMLElement>('.ads-radio-card')]
    const measure = (card: HTMLElement) => {
      const outer = card.getBoundingClientRect()
      const text = card.querySelector('.ads-radio__text')!.getBoundingClientRect()
      const control = card.querySelector('.ads-radio__control')!.getBoundingClientRect()
      return [outer.width, outer.height, text.left - outer.left, text.width, control.left - outer.left, control.top - outer.top].map(Math.round)
    }
    // Width, height, text start, text width, circle start and circle top, from Figma.
    await expect(measure(cards[0])).toEqual([360, 72, 16, 294, 324, 16])
    await expect(measure(cards[1])).toEqual([360, 72, 70, 240, 324, 16])
    await expect(measure(cards[2])).toEqual([360, 72, 70, 240, 324, 16])
    await expect(measure(cards[18])).toEqual([360, 72, 62, 248, 324, 16])
    // A disabled card is gray, also when it is chosen.
    const border = (state: string) => getComputedStyle(canvasElement.querySelector(`.radio-story-${state}`)!).borderTopColor
    await expect(border('disabled-checked')).toBe(border('disabled'))
    await expect(border('checked')).not.toBe(border('disabled'))
    for (const badge of canvasElement.querySelectorAll('.radio-story-disabled .ads-badge')) await expect(badge).toHaveClass('ads-badge--disabled')
  },
}

export const Narrow: Story = {
  name: 'Wrap on a narrow screen, and ignore props it does not have',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => {
    const Untyped = RadioCard as unknown as ComponentType<Record<string, unknown>>
    return <RadioGroup aria-label="Narrow" className="radio-story-narrow">
      <RadioCard value="a" {...shared} leadingIcon={icon} label="Backups of every project in this workspace"
        description="Averyveryverylongwordwithoutanyspaces and a sentence that needs several lines." />
      <Untyped value="b" label="Untyped code" media={avatar} leadingIcon={icon} controlPosition="start" checked name="other"
        actions={<a href="#terms">Terms</a>} />
    </RadioGroup>
  },
  play: async ({ canvas, canvasElement }) => {
    const card = canvasElement.querySelector<HTMLElement>('.ads-radio-card')!
    await expect(Math.round(card.getBoundingClientRect().width)).toBe(240)
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth)
    await expect(Math.round(card.querySelector('.ads-radio__control')!.getBoundingClientRect().width)).toBe(20)
    const untyped = canvas.getByRole<HTMLInputElement>('radio', { name: 'Untyped code' })
    await expect(untyped).not.toBeChecked()
    await expect(untyped.name).toBe(canvasElement.querySelector('input')!.name)
    await expect(canvas.queryByRole('link')).toBeNull()
    for (const name of ['actions', 'controlposition']) await expect(untyped).not.toHaveAttribute(name)
  },
}
