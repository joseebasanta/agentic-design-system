import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Icon, TextInput } from '@joseebasanta/agentic-design-system'
import type { TextInputProps, TextInputSize } from '@joseebasanta/agentic-design-system'
import { textInputDefaults } from './TextInput.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { EmailField } from './examples'
import './TextInput.stories.css'

const defaultTables = argTableFromDefaults(textInputDefaults)

type PlaygroundArgs = TextInputProps & { leadingIconName?: 'None' | 'mail-line' | 'user-6-line' | 'search-2-line' }

const meta = {
  title: 'Components/TextInput',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'forms'],
  component: TextInput,
  parameters: { layout: 'centered' },
  args: {
    label: 'Email',
    placeholder: 'name@company.com',
    hint: 'We only use it to send your sign-in link.',
    size: textInputDefaults.size,
    type: 'email',
    required: false,
    disabled: false,
    leadingIconName: 'mail-line',
    onChange: fn(),
  },
  argTypes: {
    size: { control: 'select', options: ['medium', 'small', 'x-small'], table: defaultTables.size },
    type: { control: 'select', options: ['text', 'email', 'password', 'search', 'tel', 'url', 'number'], table: defaultTables.type },
    required: { control: 'boolean', table: defaultTables.required },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    error: { control: 'text' },
    leadingIcon: { control: false },
    trailingIcon: { control: false },
    leadingSelect: { control: false },
    trailingSelect: { control: false },
    leadingIconName: { control: 'select', options: ['None', 'mail-line', 'user-6-line', 'search-2-line'], table: { category: 'Playground only' } },
  },
} satisfies Meta<PlaygroundArgs>
export default meta
type Story = StoryObj<PlaygroundArgs>

const gallery = { layout: 'padded', controls: { disable: true } }

/** Try every prop. The label is required. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: ({ leadingIconName = 'None', ...args }: PlaygroundArgs) => <div className="text-input-story-stack">
    <TextInput {...args} leadingIcon={leadingIconName === 'None' ? undefined : <Icon name={leadingIconName} size={20} />} />
  </div>,
}

/**
 * Always show a label; a hint helps before typing, and an error says how to fix the value. The
 * error replaces the hint. Both are read aloud with the field.
 */
export const LabelHintAndError: Story = {
  name: 'Label, hint and error',
  parameters: gallery,
  render: () => <div className="text-input-story-stack">
    <TextInput label="Full name" autoComplete="name" hint="As it appears on your ID." />
    <TextInput label="Email" type="email" required defaultValue="sophia@" error="Enter an email address like name@company.com." />
    <TextInput label="Company" sublabel="(Optional)" autoComplete="organization" />
  </div>,
  play: async ({ canvas }: StoryContext<PlaygroundArgs>) => {
    const name = canvas.getByRole('textbox', { name: 'Full name' })
    await expect(name).toHaveAccessibleDescription('As it appears on your ID.')
    await expect(name).not.toHaveAttribute('aria-invalid')
    const email = canvas.getByRole('textbox', { name: /Email/ })
    await expect(email).toBeRequired()
    await expect(email).toHaveAttribute('aria-invalid', 'true')
    await expect(email).toHaveAccessibleDescription('Enter an email address like name@company.com.')
    await expect(canvas.getByRole('textbox', { name: /Company/ })).not.toBeRequired()
  },
}

const onEmailSubmit = fn()

/**
 * Check the value when the form is sent, not while people type. Show the error, move focus to the
 * field, and clear the error once the value is fixed. Copy `examples/EmailField.tsx`: it is an
 * example, not a package export.
 */
export const ValidateOnSubmit: Story = {
  name: 'Validate on submit',
  parameters: gallery,
  render: () => <div className="text-input-story-stack"><EmailField onSubmit={onEmailSubmit} /></div>,
  play: async ({ canvas, userEvent }: StoryContext<PlaygroundArgs>) => {
    onEmailSubmit.mockClear()
    const email = canvas.getByRole('textbox', { name: /Work email/ })
    await userEvent.click(canvas.getByRole('button', { name: 'Continue' }))
    await expect(email).toHaveAttribute('aria-invalid', 'true')
    await expect(email).toHaveFocus()
    await expect(onEmailSubmit).not.toHaveBeenCalled()
    await userEvent.type(email, 'sophia@acme.com')
    await expect(email).not.toHaveAttribute('aria-invalid')
    await userEvent.keyboard('{Enter}')
    await expect(onEmailSubmit).toHaveBeenCalledWith('sophia@acme.com')
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const sizes: TextInputSize[] = ['medium', 'small', 'x-small']

/**
 * Placeholder, hover, focus, filled, error and disabled at each size. Hover and focus are forced
 * for review.
 */
export const StateMatrix: Story = {
  name: 'Figma Matrix · states and sizes',
  tags: ['test-only', '!manifest'],
  parameters: {
    ...gallery,
    pseudo: { hover: '.text-input-story-hover .ads-text-input__field', focusWithin: '.text-input-story-focus .ads-text-input__field' },
  },
  render: () => <div className="text-input-story-matrix">{sizes.map(size => <div key={size} className="text-input-story-stack">
    <TextInput size={size} label={`Placeholder · ${size}`} placeholder="Placeholder text" leadingIcon={<Icon name="user-6-line" size={20} />} />
    <TextInput size={size} label="Hover" placeholder="Placeholder text" className="text-input-story-hover" leadingIcon={<Icon name="user-6-line" size={20} />} />
    <TextInput size={size} label="Focus" placeholder="Placeholder text" className="text-input-story-focus" leadingIcon={<Icon name="user-6-line" size={20} />} />
    <TextInput size={size} label="Filled" defaultValue="Sophia Williams" hint="This is a hint text to help user." leadingIcon={<Icon name="user-6-line" size={20} />} />
    <TextInput size={size} label="Error" defaultValue="Sophia" error="Enter your full name." leadingIcon={<Icon name="user-6-line" size={20} />} />
    <TextInput size={size} label="Disabled" placeholder="Placeholder text" disabled hint="Managed by your administrator." leadingIcon={<Icon name="user-6-line" size={20} />} />
  </div>)}</div>,
  play: async ({ canvasElement }) => {
    const fields = canvasElement.querySelectorAll<HTMLElement>('.ads-text-input__field')
    const heights = [...fields].map(field => Math.round(field.getBoundingClientRect().height))
    await expect(heights).toEqual([...Array(6).fill(40), ...Array(6).fill(36), ...Array(6).fill(32)])
  },
}

/** Error messages use red-700 in light mode and red-300 in dark mode so 12 px text meets 4.5:1. */
export const ThemeSurfaces: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="text-input-story-matrix">{(['light', 'dark'] as const).map(mode =>
    <div key={mode} data-color-scope="" data-color-mode={mode} data-color-brand="blue" data-color-neutral="gray" className="text-input-story-theme">
      <TextInput label={`Email · ${mode}`} type="email" placeholder="name@company.com" hint="We'll send a sign-in link." />
      <TextInput label="Password" type="password" defaultValue="hunter" error="Use at least 8 characters." />
    </div>)}</div>,
}
