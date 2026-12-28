import { useState } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { PasswordStrength, TextInput } from '@joseebasanta/agentic-design-system'
import type { PasswordRequirement, PasswordStrengthLevel, PasswordStrengthProps } from '@joseebasanta/agentic-design-system'
import { passwordStrengthDefaults } from './PasswordStrength.defaults'
import { getPasswordStrengthIssues, passwordStrengthLevels, strengthOf } from './PasswordStrength.contract'
import { argTableFromDefaults } from '../../storybook/argTable'
import { ChangePasswordForm } from './examples'
import './PasswordStrength.stories.css'

const defaultTables = argTableFromDefaults(passwordStrengthDefaults)

const requirements: PasswordRequirement[] = [
  { label: 'At least 1 uppercase letter', test: (value) => /\p{Lu}/u.test(value) },
  { label: 'At least 1 number', test: (value) => /\d/.test(value) },
  { label: 'At least 8 characters', test: (value) => value.length >= 8 },
]

const meta = {
  title: 'Components/PasswordStrength',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'forms'],
  component: PasswordStrength,
  parameters: { layout: 'padded' },
  args: { value: 'Harbor', requirements },
  argTypes: {
    value: { control: 'text' },
    requirements: { control: false },
    strength: { control: 'inline-radio', options: [undefined, ...passwordStrengthLevels] },
    title: { control: 'text', table: defaultTables.title },
    metLabel: { control: 'text', table: defaultTables.metLabel },
    unmetLabel: { control: 'text', table: defaultTables.unmetLabel },
    strengthLabel: { control: false },
  },
} satisfies Meta<PasswordStrengthProps>
export default meta
type Story = StoryObj<PasswordStrengthProps>
type Context = StoryContext<PasswordStrengthProps>

/** Change `value` to see the bars and the rules. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => <div className="password-strength-story-field"><PasswordStrength {...args} /></div>,
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Password strength: weak')
  },
}

const gallery = { layout: 'padded', controls: { disable: true } }
const save = fn()

/**
 * A form to change a password. The rules are under the new password and change while people type.
 * Full code: `examples/ChangePasswordForm.tsx`.
 */
export const ChangeAPassword: Story = {
  name: 'Change a password',
  parameters: gallery,
  render: () => <ChangePasswordForm onChangePassword={save} />,
  play: async ({ canvas, step, userEvent }: Context) => {
    save.mockClear()
    const current = canvas.getByLabelText(/Current password/)
    const next = canvas.getByLabelText(/New password/)
    await expect(canvas.getByRole('heading', { level: 2, name: 'Change password' })).toBeVisible()
    await expect(next).toHaveAccessibleDescription(/Must contain: At least 12 characters/)
    await expect(canvas.queryByText(/Password strength/)).toBeNull()
    await step('Missing rules are said on the field', async () => {
      await userEvent.type(current, 'old')
      await userEvent.type(next, 'harbor')
      await userEvent.click(canvas.getByRole('button', { name: 'Change password' }))
      await expect(next).toHaveFocus()
      await expect(next).toBeInvalid()
      await expect(save).not.toHaveBeenCalled()
    })
    await step('A password with every rule is sent', async () => {
      await userEvent.type(next, '-Lantern-42')
      await expect(canvas.getByText('Password strength: strong')).toHaveRole('status')
      await userEvent.click(canvas.getByRole('button', { name: 'Change password' }))
      await expect(save).toHaveBeenCalledWith('old', 'harbor-Lantern-42')
    })
  },
}

/** Stands in for a library such as zxcvbn, which knows common passwords. */
const guess = (value: string): PasswordStrengthLevel => (/password|qwerty|1234/i.test(value) ? 'weak' : value.length < 14 ? 'moderate' : 'strong')

function OwnCheck() {
  const [value, setValue] = useState('Password1234')
  return (
    <div className="password-strength-story-field">
      <TextInput label="Password" type="password" autoComplete="new-password" aria-describedby="own-check" value={value} onChange={(event) => setValue(event.target.value)} />
      <PasswordStrength id="own-check" value={value} requirements={requirements} strength={guess(value)} />
    </div>
  )
}

/** "Password1234" meets every rule and is still easy to guess. Pass `strength` when you have a better check. */
export const OwnStrength: Story = {
  name: 'Use your own check',
  parameters: gallery,
  render: () => <OwnCheck />,
  play: async ({ canvas, userEvent }: Context) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Password strength: weak')
    await userEvent.clear(canvas.getByLabelText('Password'))
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement()
    await userEvent.type(canvas.getByLabelText('Password'), 'Harbor-Lantern-42')
    await expect(canvas.getByRole('status')).toHaveTextContent('Password strength: strong')
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

export const Matrix: Story = {
  name: 'Figma Matrix · strength',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <>
    {(['light', 'dark'] as const).map((mode) => <div key={mode} className="password-strength-story-surface" data-color-scope="" data-color-mode={mode}>
      <div className="password-strength-story-grid">
        {['', 'Harbor', 'Harbor4', 'Harbor-42'].map((value) => <PasswordStrength key={value} value={value} requirements={requirements} />)}
      </div>
    </div>)}
  </>,
  play: async ({ canvasElement }: Context) => {
    const all = [...canvasElement.querySelectorAll('.ads-password-strength')].slice(0, 4)
    const status = all.map((node) => node.querySelector('[role=status]')!.textContent)
    await expect(status).toEqual(['', 'Password strength: weak', 'Password strength: moderate', 'Password strength: strong'])
    for (const [index, node] of all.entries()) {
      // Figma: 106 high with three rules, bars of 4 px with 8 px between them.
      await expect(node.getBoundingClientRect().height).toBe(106)
      const [first, second] = [...node.querySelectorAll('.ads-password-strength__bar')].map((bar) => bar.getBoundingClientRect())
      await expect([first.height, Math.round(second.left - first.right)]).toEqual([4, 8])
      await expect(node.querySelectorAll('[class*="bar--"]')).toHaveLength(index)
      await expect(node.querySelectorAll('.ads-password-strength__rule--met')).toHaveLength(index)
    }
  },
}

export const ScreenReaderText: Story = {
  name: 'Test · what screen readers get',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <PasswordStrength value="Harbor" requirements={requirements} title="Debe tener:" metLabel="cumple" unmetLabel="falta"
    strengthLabel={(strength) => `Seguridad: ${strength}`} />,
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByRole('list', { name: 'Debe tener:' })).toBeVisible()
    await expect(canvas.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'At least 1 uppercase letter, cumple', 'At least 1 number, falta', 'At least 8 characters, falta',
    ])
    await expect(canvas.getByRole('status')).toHaveTextContent('Seguridad: weak')
  },
}

export const Contract: Story = {
  name: 'Test · strength and warnings',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <PasswordStrength value="Secret-word-1" requirements={requirements} />,
  play: async ({ canvasElement }: Context) => {
    // The password itself never reaches the page.
    await expect(canvasElement.innerHTML).not.toContain('Secret-word-1')
    const rules = (met: number, all: number) => Array.from({ length: all }, (_, index) => ({ met: index < met }))
    await expect([[0, 3], [1, 3], [2, 3], [3, 3], [1, 2], [2, 5], [3, 5], [1, 1], [0, 0]].map(([met, all]) => strengthOf(rules(met, all))))
      .toEqual(['weak', 'weak', 'moderate', 'strong', 'weak', 'weak', 'moderate', 'strong', 'weak'])
    await expect(strengthOf(rules(3, 3), 'weak')).toBe('weak')
    await expect(strengthOf(rules(3, 3), 'great')).toBe('strong')
    await expect(getPasswordStrengthIssues({ value: '', requirements })).toEqual([])
    await expect(getPasswordStrengthIssues({ requirements: [], strength: 'great' })).toHaveLength(3)
    await expect(getPasswordStrengthIssues({ value: '', requirements: [requirements[0], requirements[0]] })).toHaveLength(1)
  },
}
