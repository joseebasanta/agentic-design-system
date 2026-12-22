import { useState } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Checkbox } from '@joseebasanta/agentic-design-system'
import type { CheckboxProps } from '@joseebasanta/agentic-design-system'
import { checkboxDefaults } from './Checkbox.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { NotificationChannels } from './examples'
import './Checkbox.stories.css'

const defaultTables = argTableFromDefaults(checkboxDefaults)

const meta = {
  title: 'Components/Checkbox',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'forms'],
  component: Checkbox,
  parameters: { layout: 'centered' },
  args: {
    label: 'Remember me',
    indeterminate: checkboxDefaults.indeterminate,
    disabled: checkboxDefaults.disabled,
    onChange: fn(),
  },
  argTypes: {
    indeterminate: { control: 'boolean', table: defaultTables.indeterminate },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    checked: { control: false },
    defaultChecked: { control: 'boolean' },
  },
} satisfies Meta<CheckboxProps>
export default meta
type Story = StoryObj<CheckboxProps>

export const Playground: Story = {}

const gallery = { layout: 'padded', controls: { disable: true } }

export const LabelAndDescription: Story = {
  name: 'Label the choice and explain it',
  parameters: { ...gallery, docs: { description: { story: 'Clicking the label toggles the box. A description is linked with aria-describedby and makes the label medium weight.' } } },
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

export const SelectAll: Story = {
  name: 'Show a partly selected group',
  parameters: { ...gallery, docs: { description: { story: 'A real component, `examples/NotificationChannels.tsx`. The parent is indeterminate (announced as mixed) while some children are checked; activating it selects or clears all.' } } },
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

function Controlled() {
  const [checked, setChecked] = useState(true)
  return <Checkbox label="Email me about product updates" checked={checked} onChange={(event) => setChecked(event.target.checked)} />
}

export const StateMatrix: Story = {
  name: 'Figma Matrix · states',
  parameters: {
    ...gallery,
    pseudo: { hover: '.checkbox-story-hover', focusVisible: '.checkbox-story-focus .ads-checkbox__input' },
    docs: { description: { story: 'Unchecked, checked and mixed in default, hover, focus and disabled. Hover and focus are forced for review.' } },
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

export const ThemeSurfaces: Story = {
  name: 'Follow the color mode and brand',
  parameters: { ...gallery, docs: { description: { story: 'The box is drawn with tokens, so it follows color mode and brand.' } } },
  render: () => <div className="checkbox-story-row">{(['light', 'dark'] as const).flatMap(mode => (['blue', 'purple'] as const).map(brand =>
    <div key={`${mode}-${brand}`} data-color-scope="" data-color-mode={mode} data-color-brand={brand} data-color-neutral="gray" className="checkbox-story-theme">
      <Checkbox label={`${mode} / ${brand}`} defaultChecked />
      <Checkbox label="Unchecked" />
      <Checkbox label="Mixed" indeterminate />
    </div>))}</div>,
}
