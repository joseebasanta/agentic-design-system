import { useState } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Badge, Checkbox, LinkButton } from '@joseebasanta/agentic-design-system'
import type { CheckboxProps } from '@joseebasanta/agentic-design-system'
import { checkboxDefaults } from './Checkbox.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { checkboxControlPositions } from './Checkbox.contract'
import { NotificationChannels, PrivacySettings } from './examples'
import './Checkbox.stories.css'

const defaultTables = argTableFromDefaults(checkboxDefaults)

const meta = {
  title: 'Components/Checkbox/Checkbox',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-checkbox',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'forms'],
  component: Checkbox,
  parameters: { layout: 'centered' },
  args: {
    label: 'Remember me',
    indeterminate: checkboxDefaults.indeterminate,
    disabled: checkboxDefaults.disabled,
    controlPosition: checkboxDefaults.controlPosition,
    onChange: fn(),
  },
  argTypes: {
    indeterminate: { control: 'boolean', table: defaultTables.indeterminate },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    controlPosition: { control: 'inline-radio', options: checkboxControlPositions, table: defaultTables.controlPosition },
    badge: { control: false },
    actions: { control: false },
    checked: { control: false },
    defaultChecked: { control: 'boolean' },
  },
} satisfies Meta<CheckboxProps>
export default meta
type Story = StoryObj<CheckboxProps>

const gallery = { layout: 'padded', controls: { disable: true } }

/** Try every prop. The label is required. */
export const Playground: Story = { tags: ['!manifest'] }

/**
 * Say what turning it on does; add a description only if the label is not enough. Clicking the
 * text also toggles the box.
 */
export const LabelAndDescription: Story = {
  name: 'Label and description',
  parameters: gallery,
  render: () => <div className="checkbox-story-stack">
    <Checkbox label="Remember me" name="remember" />
    <Checkbox label="Share usage data" sublabel="(Optional)" description="Helps us improve the product. You can turn it off at any time." />
  </div>,
  play: async ({ canvas, userEvent }: StoryContext<CheckboxProps>) => {
    const remember = canvas.getByRole('checkbox', { name: 'Remember me' })
    await expect(remember).not.toBeChecked()
    await userEvent.click(canvas.getByText('Remember me'))
    await expect(remember).toBeChecked()
    remember.blur()
    await userEvent.tab()
    await expect(remember).toHaveFocus()
    await userEvent.keyboard(' ')
    await expect(remember).not.toBeChecked()
    const share = canvas.getByRole('checkbox', { name: /Share usage data/ })
    await expect(share).toHaveAccessibleDescription('Helps us improve the product. You can turn it off at any time.')
  },
}

/**
 * Use `indeterminate` on the parent when only some of its options are on. Clicking the parent
 * selects or clears all of them. Copy `examples/NotificationChannels.tsx`: it is an example, not a
 * package export.
 */
export const SelectAll: Story = {
  name: 'Select all',
  parameters: gallery,
  render: () => <NotificationChannels />,
  play: async ({ canvas, userEvent }: StoryContext<CheckboxProps>) => {
    const all = canvas.getByRole<HTMLInputElement>('checkbox', { name: 'All notifications' })
    await expect(all.indeterminate).toBe(true)
    await expect(all).toHaveAttribute('data-indeterminate')
    await userEvent.click(all)
    await expect(all.indeterminate).toBe(false)
    await expect(all).toBeChecked()
    for (const name of ['Email', 'Push', 'SMS']) await expect(canvas.getByRole('checkbox', { name })).toBeChecked()
    await userEvent.click(canvas.getByRole('checkbox', { name: 'SMS' }))
    await expect(all.indeterminate).toBe(true)
  },
}

/**
 * Add a badge to the option you suggest and a link to the ones that need more explanation. The
 * link does not toggle the box. Copy `examples/PrivacySettings.tsx`: it is an example, not a
 * package export.
 */
export const Settings: Story = {
  name: 'Settings with a badge and links',
  parameters: gallery,
  render: () => <div className="checkbox-story-stack"><PrivacySettings /></div>,
  play: async ({ canvas, userEvent }: StoryContext<CheckboxProps>) => {
    const log = canvas.getByRole('checkbox', { name: /^Activity log/ })
    const link = canvas.getByRole('link', { name: 'What the log includes' })
    await expect(link.closest('label')).toBeNull()
    // Stay on the page. preventDefault on the link does not stop a label around it, so the check below still counts.
    let clicks = 0
    link.addEventListener('click', (event) => { clicks += 1; event.preventDefault() })
    await userEvent.click(link)
    await expect(clicks).toBe(1)
    await expect(log).not.toBeChecked()
    await userEvent.click(canvas.getByText('Activity log'))
    await expect(log).toBeChecked()
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(canvas.getByRole('checkbox', { name: /^Personalized experience Advised/ })).toBeChecked()
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

function Controlled() {
  const [checked, setChecked] = useState(true)
  return <Checkbox label="Email me about product updates" checked={checked} onChange={(event) => setChecked(event.target.checked)} />
}

/**
 * Unchecked, checked and mixed in default, hover, focus and disabled. Hover and focus are forced
 * for review.
 */
export const StateMatrix: Story = {
  name: 'Figma Matrix · states',
  tags: ['test-only', '!manifest'],
  parameters: {
    ...gallery,
    pseudo: { hover: '.checkbox-story-hover', focusVisible: '.checkbox-story-focus .ads-checkbox__input' },
  },
  render: () => <div className="checkbox-story-matrix">
    {(['default', 'hover', 'focus', 'disabled'] as const).flatMap(state => [
      <Checkbox key={`${state}-off`} label={`Unchecked · ${state}`} disabled={state === 'disabled'} className={`checkbox-story-${state}`} />,
      <Checkbox key={`${state}-on`} label={`Checked · ${state}`} defaultChecked disabled={state === 'disabled'} className={`checkbox-story-${state}`} />,
      <Checkbox key={`${state}-mixed`} label={`Mixed · ${state}`} indeterminate disabled={state === 'disabled'} className={`checkbox-story-${state}`} />,
      state === 'default' ? <Controlled key="controlled" /> : <span key={`${state}-gap`} />,
    ])}
  </div>,
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector<HTMLElement>('.ads-checkbox__box')
    const control = canvasElement.querySelector<HTMLElement>('.ads-checkbox__control')
    await expect(Math.round(box!.getBoundingClientRect().width)).toBe(16)
    await expect(Math.round(control!.getBoundingClientRect().width)).toBe(20)
  },
}

/** The box is drawn with tokens, so it follows color mode and brand. */
export const ThemeSurfaces: Story = {
  name: 'Follow the color mode and brand',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="checkbox-story-row">{(['light', 'dark'] as const).flatMap(mode => (['blue', 'purple'] as const).map(brand =>
    <div key={`${mode}-${brand}`} data-color-scope="" data-color-mode={mode} data-color-brand={brand} data-color-neutral="gray" className="checkbox-story-theme">
      <Checkbox label={`${mode} / ${brand}`} defaultChecked />
      <Checkbox label="Unchecked" />
      <Checkbox label="Mixed" indeterminate />
    </div>))}</div>,
}

/** Checkbox Label in Figma: with and without a description, the box at the start and at the end. */
export const LabelMatrix: Story = {
  name: 'Figma Matrix · badge, link and side',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="checkbox-story-labels">
    {[undefined, 'Insert the checkbox description here.'].flatMap(description => [false, true].flatMap(on => checkboxControlPositions.map(position =>
      <Checkbox key={`${description}-${on}-${position}`} label="Label" sublabel="(Sublabel)" description={description} defaultChecked={on}
        controlPosition={position} badge={<Badge size="small" color="blue" visualStyle="light">New</Badge>}
        actions={description && <LinkButton size="small" href="#more">Link Button</LinkButton>} />)))}
    <Checkbox label="Disabled" badge={<Badge size="small" color="blue">New</Badge>} disabled />
    <Checkbox label="A long label that needs more than one line at the end of a settings list" controlPosition="end" />
  </div>,
  play: async ({ canvasElement }) => {
    const cells = [...canvasElement.querySelector('.checkbox-story-labels')!.children] as HTMLElement[]
    const measure = (cell: HTMLElement) => {
      const outer = cell.getBoundingClientRect()
      const at = (selector: string) => cell.querySelector(selector)?.getBoundingClientRect()
      return [outer.height, at('.ads-checkbox__control')!.left - outer.left, at('.ads-checkbox__title')!.left - outer.left,
        (at('.ads-link-button')?.left ?? outer.left) - outer.left].map(Math.round)
    }
    // Height, box start, text start and link start, from Figma.
    await expect(measure(cells[0])).toEqual([20, 0, 28, 0])
    await expect(measure(cells[1])).toEqual([20, 280, 0, 0])
    await expect(measure(cells[4])).toEqual([66, 0, 28, 28])
    await expect(measure(cells[5])).toEqual([66, 280, 0, 0])
    await expect(cells[8].querySelector('.ads-badge')).toHaveClass('ads-badge--disabled')
  },
}
