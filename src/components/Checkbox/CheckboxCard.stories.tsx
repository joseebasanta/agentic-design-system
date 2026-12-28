import type { ComponentType } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Avatar, Badge, CheckboxCard, Icon } from '@joseebasanta/agentic-design-system'
import { checkboxCardDefaults } from './Checkbox.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { people } from '../Avatar/Avatar.fixtures'
import { PlanAddOns } from './examples'
import './Checkbox.stories.css'

const defaultTables = argTableFromDefaults(checkboxCardDefaults)

const meta = {
  title: 'Components/Checkbox/CheckboxCard',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-checkboxcard',
  component: CheckboxCard,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  parameters: { layout: 'padded' },
  args: {
    label: 'Daily backups',
    sublabel: '$5 / month',
    description: 'Restore any day of the last month.',
    leadingIcon: <Icon name="shield-check-line" />,
    disabled: checkboxCardDefaults.disabled,
    onChange: fn(),
  },
  argTypes: {
    leadingIcon: { control: false },
    media: { control: false },
    badge: { control: false },
    checked: { control: false },
    defaultChecked: { control: 'boolean' },
    disabled: { control: 'boolean', table: defaultTables.disabled },
  },
} satisfies Meta<typeof CheckboxCard>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { controls: { disable: true } }

/** The card fills its container. Set the width there, about 360 px. */
export const Playground: Story = {
  tags: ['!manifest'],
  decorators: [(Story) => <div className="checkbox-story-card">{Story()}</div>],
}

/**
 * Optional extras, any number of them. Every card has an icon, a price and one sentence, so they
 * are easy to compare. Copy `examples/PlanAddOns.tsx`: it is an example, not a package export.
 */
export const AddOns: Story = {
  name: 'Choose add-ons',
  parameters: gallery,
  render: () => <PlanAddOns />,
  play: async ({ canvas, userEvent }) => {
    const analytics = canvas.getByRole('checkbox', { name: 'Analytics $8 / month' })
    await expect(canvas.getByRole('checkbox', { name: 'Daily backups $5 / month Popular' })).toBeChecked()
    await expect(analytics).toHaveAccessibleDescription('See which pages people visit and leave.')
    // Anywhere on the card toggles it, also the description.
    await userEvent.click(canvas.getByText('See which pages people visit and leave.'))
    await expect(analytics).toBeChecked()
    await expect(canvas.getByRole('status')).toHaveTextContent('Add-ons total: $13 / month')
    await userEvent.keyboard(' ')
    await expect(analytics).not.toBeChecked()
  },
}

/** Use `media` for a face or a logo. The label names the person, because the picture is hidden from screen readers. */
export const People: Story = {
  name: 'Choose people',
  parameters: gallery,
  render: () => (
    <fieldset className="checkbox-story-fieldset">
      <legend className="ads-type-label-sm">Share the report with</legend>
      <CheckboxCard name="people" value="sophia" defaultChecked label="Sophia Williams" description="Design lead"
        media={<Avatar size={40} name="Sophia Williams" color="yellow" />} />
      <CheckboxCard name="people" value="arthur" label="Arthur Taylor" description="Finance"
        media={<Avatar size={40} name="Arthur Taylor" color="blue" />} />
    </fieldset>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox', { name: 'Sophia Williams' })).toBeChecked()
    await expect(canvas.queryByRole('img')).toBeNull()
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const shared = {
  label: 'Label',
  sublabel: '(Sublabel)',
  badge: <Badge size="small" color="blue" visualStyle="light">New</Badge>,
  description: 'Insert the checkbox description here.',
}
const icon = <Icon name="user-6-line" />
const avatar = <Avatar size={40} name={people[0].name} src={people[0].photo} />
// Stand-ins for a payment logo (32 x 24) and a brand logo (40 x 40).
const paymentLogo = <svg width="32" height="24" viewBox="0 0 32 24"><rect width="32" height="24" rx="4" fill="#252525" /><circle cx="13" cy="12" r="6" fill="#eb001b" /><circle cx="20" cy="12" r="6" fill="#f79e1b" /></svg>
const brandLogo = <svg width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#1fc16b" /><path d="M12 21h16" stroke="#fff" strokeWidth="4" /></svg>

/** Hover and focus are forced for review. The last row has the other pictures and the shortest card. */
export const StateMatrix: Story = {
  name: 'Figma Matrix · types and states',
  tags: ['test-only', '!manifest'],
  parameters: {
    ...gallery,
    pseudo: { hover: '.checkbox-story-hover', focusVisible: '.checkbox-story-focus .ads-checkbox__input' },
  },
  decorators: [(Story) => <div className="checkbox-story-cards">{Story()}</div>],
  render: () => <>
    {(['default', 'hover', 'checked', 'focus', 'disabled', 'disabled-checked'] as const).flatMap(state => {
      const props = {
        ...shared,
        className: `checkbox-story-${state}`,
        defaultChecked: state.endsWith('checked'),
        disabled: state.startsWith('disabled'),
      }
      return [
        <CheckboxCard key={`${state}-basic`} {...props} />,
        <CheckboxCard key={`${state}-icon`} {...props} leadingIcon={icon} />,
        <CheckboxCard key={`${state}-avatar`} {...props} media={avatar} />,
      ]
    })}
    <CheckboxCard {...shared} media={paymentLogo} />
    <CheckboxCard {...shared} media={brandLogo} />
    <CheckboxCard label="Only a label" />
  </>,
  play: async ({ canvasElement }) => {
    const cards = [...canvasElement.querySelectorAll<HTMLElement>('.ads-checkbox-card')]
    const measure = (card: HTMLElement) => {
      const outer = card.getBoundingClientRect()
      const text = card.querySelector('.ads-checkbox__text')!.getBoundingClientRect()
      const control = card.querySelector('.ads-checkbox__control')!.getBoundingClientRect()
      return [outer.width, outer.height, text.left - outer.left, text.width, control.left - outer.left, control.top - outer.top].map(Math.round)
    }
    // Width, height, text start, text width, box start and box top, from Figma.
    await expect(measure(cards[0])).toEqual([360, 72, 16, 294, 324, 16])
    await expect(measure(cards[1])).toEqual([360, 72, 70, 240, 324, 16])
    await expect(measure(cards[2])).toEqual([360, 72, 70, 240, 324, 16])
    // A disabled card is gray, also when it is checked.
    const border = (state: string) => getComputedStyle(canvasElement.querySelector(`.checkbox-story-${state}`)!).borderTopColor
    await expect(border('disabled-checked')).toBe(border('disabled'))
    await expect(border('checked')).not.toBe(border('disabled'))
    await expect(measure(cards[18])).toEqual([360, 72, 62, 248, 324, 16])
    for (const badge of canvasElement.querySelectorAll('.checkbox-story-disabled .ads-badge')) await expect(badge).toHaveClass('ads-badge--disabled')
  },
}

export const ThemeSurfaces: Story = {
  name: 'Follow the color mode and brand',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  decorators: [(Story) => <div className="checkbox-story-row">{Story()}</div>],
  render: () => <>{(['light', 'dark'] as const).flatMap(mode => (['blue', 'purple'] as const).map(brand =>
    <div key={`${mode}-${brand}`} data-color-scope="" data-color-mode={mode} data-color-brand={brand} data-color-neutral="gray" className="checkbox-story-theme checkbox-story-theme--card">
      <CheckboxCard {...shared} label={`${mode} / ${brand}`} leadingIcon={icon} defaultChecked />
      <CheckboxCard {...shared} leadingIcon={icon} />
      <CheckboxCard {...shared} leadingIcon={icon} disabled defaultChecked />
    </div>))}</>,
}

export const LongText: Story = {
  name: 'Wrap on a narrow screen',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  decorators: [(Story) => <div className="checkbox-story-narrow">{Story()}</div>],
  render: () => <CheckboxCard {...shared} leadingIcon={icon} label="Backups of every project in this workspace"
    description="Averyveryverylongwordwithoutanyspaces and a sentence that needs several lines." />,
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector<HTMLElement>('.ads-checkbox-card')!
    await expect(Math.round(card.getBoundingClientRect().width)).toBe(240)
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth)
    await expect(Math.round(card.querySelector('.ads-checkbox__control')!.getBoundingClientRect().width)).toBe(20)
  },
}

export const Contract: Story = {
  name: 'Ignore props it does not have',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => {
    const Untyped = CheckboxCard as unknown as ComponentType<Record<string, unknown>>
    return <Untyped label="Untyped code" media={avatar} leadingIcon={icon} indeterminate controlPosition="start"
      actions={<a href="#terms">Terms</a>} />
  },
  play: async ({ canvas, canvasElement }) => {
    const input = canvas.getByRole<HTMLInputElement>('checkbox', { name: 'Untyped code' })
    await expect(input.indeterminate).toBe(false)
    await expect(canvas.queryByRole('link')).toBeNull()
    await expect(canvasElement.querySelector('.ads-checkbox-card__icon')).toBeNull()
    for (const name of ['actions', 'controlposition', 'indeterminate']) await expect(input).not.toHaveAttribute(name)
  },
}
