import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { CompactSelect, Icon, SelectOption, TextInput } from '@joseebasanta/agentic-design-system'
import type { CompactSelectProps } from '@joseebasanta/agentic-design-system'
import { selectAligns, selectSizes } from './Select.contract'
import { compactSelectDefaults } from './Select.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { RequestPayment } from './examples'
import './Select.stories.css'

const defaultTables = argTableFromDefaults(compactSelectDefaults)

const meta = {
  title: 'Components/Select/CompactSelect',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-compactselect',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  component: CompactSelect,
  parameters: { layout: 'padded' },
  args: {
    label: 'Rows per page',
    defaultValue: '25',
    size: compactSelectDefaults.size,
    align: compactSelectDefaults.align,
    disabled: compactSelectDefaults.disabled,
    onValueChange: fn(),
    children: ['10', '25', '50', '100'].map((rows) => <SelectOption key={rows} value={rows} shortLabel={rows}>{`${rows} rows`}</SelectOption>),
  },
  argTypes: {
    size: { control: 'inline-radio', options: selectSizes, table: defaultTables.size },
    align: { control: 'inline-radio', options: selectAligns },
    placeholder: { control: 'text', table: defaultTables.placeholder },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    value: { control: false }, defaultValue: { control: false }, children: { control: false }, leadingIcon: { control: false }, ref: { control: false },
  },
} satisfies Meta<typeof CompactSelect>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { layout: 'padded', controls: { disable: true } }

/** Try every prop. The label is only for screen readers, so the page around must say what it is. */
export const Playground: Story = { tags: ['!manifest'] }

const requested = fn()

/**
 * Put it in a `TextInput` when the value needs a second, small answer: a country code or a currency.
 * It then belongs to the field and follows its size. Copy `examples/RequestPayment.tsx`: it is an
 * example, not a package export.
 */
export const InATextInput: Story = {
  name: 'Phone number and amount',
  parameters: gallery,
  beforeEach: () => { requested.mockClear() },
  render: () => <RequestPayment onRequest={requested} />,
  play: async ({ canvas, userEvent }) => {
    const code = canvas.getByRole('combobox', { name: 'Country code' })
    // The short text is for the eyes, the whole one for screen readers.
    await expect(code).toHaveTextContent('France+33')
    await userEvent.type(canvas.getByRole('textbox', { name: /Phone number/ }), '612345678')
    await userEvent.click(code)
    await userEvent.click(canvas.getByRole('option', { name: 'Germany +49' }))
    const currency = canvas.getByRole('combobox', { name: 'Currency' })
    await userEvent.click(currency)
    // At the end of the field, so the list lines up there.
    const list = currency.parentElement!.querySelector('.ads-select__panel')!.getBoundingClientRect()
    await expect(Math.abs(list.right - currency.getBoundingClientRect().right)).toBeLessThan(0.6)
    await userEvent.keyboard('u{Enter}')
    await userEvent.type(canvas.getByRole('textbox', { name: /Amount/ }), '20')
    await userEvent.click(canvas.getByRole('button', { name: 'Request payment' }))
    await expect(requested).toHaveBeenCalledWith({ country: '+49', phone: '612345678', amount: '20', currency: 'USD' })
  },
}

/** In a toolbar or under a table, where the text next to it says what it is. */
export const RowsPerPage: Story = {
  name: 'Rows per page',
  parameters: gallery,
  args: { size: 'x-small' },
  render: (args) => (
    <div className="ads-type-paragraph-sm select-story-row" style={{ gap: 'var(--ads-spacing-8)' }}>
      <span aria-hidden="true">Rows per page</span>
      <CompactSelect {...args} />
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Rows per page' })
    await userEvent.click(field)
    await userEvent.click(canvas.getByRole('option', { name: '50 rows' }))
    await expect(args.onValueChange).toHaveBeenCalledWith('50')
    await expect(field).toHaveTextContent('50 rows50')
  },
}

// Tests and Figma matrices, hidden as in Select.stories.tsx.

const flag = <svg viewBox="0 0 30 30" width="20" height="20" style={{ borderRadius: 'var(--ads-radius-full)' }}><rect width="10" height="30" fill="#002654" /><rect x="10" width="10" height="30" fill="#ffffff" /><rect x="20" width="10" height="30" fill="#ce1126" /></svg>
const kinds = { icon: { leadingIcon: <Icon name="flashlight-line" /> }, flag: { media: flag }, text: { shortLabel: '48' } }
const states = ['default', 'filled', 'hover', 'focus', 'disabled', 'error'] as const
const pseudo = { hover: '.select-story-hover .ads-select__field', focus: '.select-story-focus .ads-select__field' }

function Compact({ state, kind, ...props }: Partial<CompactSelectProps> & { state: string; kind: keyof typeof kinds }) {
  return (
    <CompactSelect {...props} label={`${kind} ${state}`} className={`select-story-${state}`} disabled={state === 'disabled'}
      aria-invalid={state === 'error' || undefined} defaultValue={state === 'default' ? '' : 'one'} placeholder="48"
      leadingIcon={kind === 'icon' ? kinds.icon.leadingIcon : undefined}>
      <SelectOption value="one" {...kinds[kind]}>One</SelectOption>
    </CompactSelect>
  )
}

/** Icon, flag and text in every state and size. Hover and focus are forced for review. */
export const Matrix: Story = {
  name: 'Figma Matrix',
  tags: ['test-only', '!manifest'],
  parameters: { ...gallery, pseudo },
  render: () => (
    <div className="select-story-small select-story-still">
      {states.flatMap((state) => selectSizes.flatMap((size) => (['icon', 'flag', 'text'] as const).map((kind) => (
        <Compact key={state + size + kind} state={state} size={size} kind={kind} />
      ))))}
    </div>
  ),
  play: async ({ canvas }) => {
    const box = (name: string) => canvas.getAllByRole('combobox', { name }).map((field) => {
      const { width, height } = field.getBoundingClientRect()
      return [Math.round(width), height]
    })
    await expect(box('icon filled')).toEqual([[64, 40], [60, 36], [54, 32]])
    await expect(box('flag filled')).toEqual([[64, 40], [60, 36], [52, 32]])
    // Figma has 64, 62 and 56. The text itself can be a pixel narrower here.
    box('text filled').forEach(([width, height], index) => {
      void expect(height).toBe([40, 36, 32][index])
      void expect(Math.abs(width! - [64, 62, 56][index]!)).toBeLessThanOrEqual(1)
    })
  },
}

/** Inside a TextInput: at the start and at the end, in every size and state. */
export const InTextInputMatrix: Story = {
  name: 'Figma Matrix · for input',
  tags: ['test-only', '!manifest'],
  parameters: {
    ...gallery,
    pseudo: {
      hover: ['.select-story-hover .ads-text-input__field', '.select-story-hover-select .ads-text-input__field', '.select-story-hover-select .ads-select--in-input', '.select-story-hover-select .ads-select__field'],
      focusWithin: ['.select-story-focus .ads-text-input__field', '.select-story-focus-select .ads-text-input__field'],
      focus: '.select-story-focus-select .ads-select__field',
      focusVisible: '.select-story-focus-select .ads-select__field',
    },
  },
  render: () => (
    <div className="select-story-input select-story-still">
      {([['medium'], ['small'], ['x-small'], ['medium', 'hover'], ['medium', 'hover-select'], ['medium', 'focus'], ['medium', 'focus-select'], ['medium', 'disabled'], ['medium', 'error']] as const).map(([size, state]) => {
        const shared = { size, className: `select-story-${state}`, disabled: state === 'disabled', error: state === 'error' ? 'Enter a number.' : undefined }
        const select = (label: string, shortLabel: string) => <CompactSelect label={`${label} ${size} ${state ?? ''}`} defaultValue="one"><SelectOption value="one" shortLabel={shortLabel} media={flag}>One</SelectOption></CompactSelect>
        return <div key={size + state} style={{ display: 'grid', gap: 8 }}>
          <TextInput {...shared} label={`Phone ${state ?? size}`} placeholder="(555) 000-0000" leadingSelect={select('Code', '+1')} />
          <TextInput {...shared} label={`Amount ${state ?? size}`} defaultValue="0.00" trailingSelect={select('Currency', 'USD')} />
        </div>
      })}
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const fields = [...canvasElement.querySelectorAll('.ads-text-input__field')].slice(0, 6).map((field) => field.getBoundingClientRect().height)
    await expect(fields).toEqual([40, 40, 36, 36, 32, 32])
    // 98, 96 and 88 px in Figma, with "USD".
    const widths = ['Currency medium', 'Currency small', 'Currency x-small'].map((name) => canvas.getByRole('combobox', { name }).getBoundingClientRect().width)
    widths.forEach((width, index) => { void expect(Math.abs(width - [98, 96, 88][index]!)).toBeLessThan(2.1) })
    await expect(canvas.getByRole('combobox', { name: 'Currency medium disabled' })).toBeDisabled()
  },
}
