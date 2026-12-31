import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Icon, InlineSelect, SelectOption } from '@joseebasanta/agentic-design-system'
import { selectAligns } from './Select.contract'
import { inlineSelectDefaults } from './Select.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { InvitePerson } from './examples'
import './Select.stories.css'

const defaultTables = argTableFromDefaults(inlineSelectDefaults)

const meta = {
  title: 'Components/Select/InlineSelect',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-inlineselect',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  component: InlineSelect,
  parameters: { layout: 'padded' },
  args: {
    label: 'Currency',
    defaultValue: 'usd',
    align: inlineSelectDefaults.align,
    disabled: inlineSelectDefaults.disabled,
    onValueChange: fn(),
    children: [
      <SelectOption key="usd" value="usd" shortLabel="USD">US dollar</SelectOption>,
      <SelectOption key="eur" value="eur" shortLabel="EUR">Euro</SelectOption>,
      <SelectOption key="gbp" value="gbp" shortLabel="GBP">British pound</SelectOption>,
    ],
  },
  argTypes: {
    align: { control: 'inline-radio', options: selectAligns },
    placeholder: { control: 'text', table: defaultTables.placeholder },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    value: { control: false }, defaultValue: { control: false }, children: { control: false }, leadingIcon: { control: false }, ref: { control: false },
  },
} satisfies Meta<typeof InlineSelect>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { layout: 'padded', controls: { disable: true } }

/** Try every prop. */
export const Playground: Story = { tags: ['!manifest'] }

const invited = fn()

/**
 * At the end of a `TextInput`, for what goes with the text: the role of the person you invite. Copy
 * `examples/InvitePerson.tsx`: it is an example, not a package export.
 */
export const InATextInput: Story = {
  name: 'Invite a person',
  parameters: gallery,
  beforeEach: () => { invited.mockClear() },
  render: () => <InvitePerson onInvite={invited} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: /Invite a person/ }), 'emma@example.com')
    await userEvent.tab()
    const role = canvas.getByRole('combobox', { name: 'Role' })
    await expect(role).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}{End}')
    // The list keeps its distance from the whole field, not from the text.
    const list = role.parentElement!.querySelector('.ads-select__panel')!.getBoundingClientRect()
    await expect(list.top - role.closest('.ads-text-input__field')!.getBoundingClientRect().bottom).toBe(10)
    await userEvent.keyboard('{Enter}')
    await expect(role).toHaveTextContent('Can edit')
    await userEvent.click(canvas.getByRole('button', { name: 'Send invite' }))
    await expect(invited).toHaveBeenCalledWith('emma@example.com', 'edit')
  },
}

/** In a sentence that people can change. The words around it say what it is. */
export const InASentence: Story = {
  name: 'In a sentence',
  parameters: gallery,
  render: (args) => <p className="ads-type-paragraph-sm select-story-text">Show all prices in <InlineSelect {...args} />, with taxes included.</p>,
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Currency' })
    await userEvent.click(field)
    await userEvent.click(canvas.getByRole('option', { name: 'Euro' }))
    await expect(args.onValueChange).toHaveBeenCalledWith('eur')
    await expect(field.getBoundingClientRect().height).toBe(20)
  },
}

// Tests and Figma matrices, hidden as in Select.stories.tsx.

const flag = <svg viewBox="0 0 30 30" width="20" height="20" style={{ borderRadius: 'var(--ads-radius-full)' }}><rect width="10" height="30" fill="#002654" /><rect x="10" width="10" height="30" fill="#ffffff" /><rect x="20" width="10" height="30" fill="#ce1126" /></svg>

/** With an icon, a flag and only text. Hover and focus are forced for review. */
export const Matrix: Story = {
  name: 'Figma Matrix',
  tags: ['test-only', '!manifest'],
  parameters: { ...gallery, pseudo: { hover: '.select-story-hover .ads-select__field', focusVisible: '.select-story-focus .ads-select__field' } },
  render: () => (
    <div className="select-story-small select-story-still" style={{ gridTemplateColumns: 'repeat(4, max-content)', gap: 24 }}>
      {(['icon', 'flag', 'text'] as const).flatMap((kind) => ['default', 'hover', 'focus', 'disabled'].map((state) => (
        <InlineSelect key={kind + state} label={`${kind} ${state}`} className={`select-story-${state}`} disabled={state === 'disabled'} defaultValue="one"
          leadingIcon={kind === 'icon' ? <Icon name="global-line" /> : undefined}>
          <SelectOption value="one" shortLabel="USD" media={kind === 'flag' ? flag : undefined}>US dollar</SelectOption>
        </InlineSelect>
      )))}
    </div>
  ),
  play: async ({ canvas }) => {
    const width = (name: string) => canvas.getByRole('combobox', { name }).getBoundingClientRect().width
    await expect(Math.abs(width('icon default') - 76)).toBeLessThan(2.1)
    await expect(Math.abs(width('flag default') - 74)).toBeLessThan(2.1)
  },
}
