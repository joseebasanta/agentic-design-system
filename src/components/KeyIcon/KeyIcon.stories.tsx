import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Icon, KeyIcon, PaymentIcon } from '@joseebasanta/agentic-design-system'
import type { KeyIconProps } from '@joseebasanta/agentic-design-system'
import { keyIconDefaults } from './KeyIcon.defaults'
import {
  getKeyIconIssues, getPaymentIconIssues, keyIconColors, keyIconSizes, keyIconVisualStyles, paymentCategories,
} from './KeyIcon.contract'
import { argTableFromDefaults } from '../../storybook/argTable'
import './KeyIcon.stories.css'

const defaultTables = argTableFromDefaults(keyIconDefaults)
const user = <Icon name="user-6-line" />

const meta = {
  title: 'Components/KeyIcon/KeyIcon',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-keyicon',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'layout'],
  component: KeyIcon,
  parameters: { layout: 'padded' },
  args: { icon: 'lock', ...keyIconDefaults },
  argTypes: {
    icon: {
      control: 'inline-radio', options: ['lock', 'user', 'bank'],
      mapping: { lock: <Icon name="lock-line" />, user, bank: <Icon name="bank-line" /> },
    },
    size: { control: 'inline-radio', options: keyIconSizes, table: defaultTables.size },
    color: { control: 'select', options: keyIconColors, table: defaultTables.color },
    visualStyle: { control: 'inline-radio', options: keyIconVisualStyles, table: defaultTables.visualStyle },
    'aria-label': { control: 'text' },
  },
} satisfies Meta<KeyIconProps>
export default meta
type Story = StoryObj<KeyIconProps>
type Context = StoryContext<KeyIconProps>

/** Try every prop. Gray with a border is the usual look. */
export const Playground: Story = { tags: ['!manifest'] }

const gallery = { layout: 'padded', controls: { disable: true } }

/** At 64 px, above the title of a page with one task, such as signing in. */
export const AboveATitle: Story = {
  name: 'Above the title of a page',
  parameters: gallery,
  render: () => <div style={{ display: 'grid', justifyItems: 'center', gap: 8, textAlign: 'center' }}>
    <KeyIcon size={64} icon={<Icon name="mail-check-fill" />} />
    <h2 className="ads-type-title-h5" style={{ margin: 0, color: 'var(--ads-color-text-strong-950)' }}>Check your email</h2>
    <p className="ads-type-paragraph-md" style={{ margin: 0, color: 'var(--ads-color-text-sub-600)' }}>We sent a link to emma@example.com.</p>
  </div>,
  play: async ({ canvas }: Context) => {
    // It says nothing new, so screen readers skip it.
    await expect(canvas.queryByRole('img')).toBeNull()
  },
}

/** `lighter` with a color helps people find a kind of thing in a list. The word next to it says what it is. */
export const KindsInAList: Story = {
  name: 'Tell kinds apart in a list',
  parameters: gallery,
  render: () => <ul style={{ display: 'grid', gap: 12, margin: 0, padding: 0, listStyle: 'none' }}>
    {([['folder-line', 'yellow', 'Folder'], ['file-text-line', 'blue', 'Document'], ['image-line', 'purple', 'Picture']] as const).map(([icon, color, name]) =>
      <li key={name} className="key-icon-story-row ads-type-label-sm">
        <KeyIcon size={32} visualStyle="lighter" color={color} icon={<Icon name={icon} />} />{name}
      </li>)}
  </ul>,
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

export const Matrix: Story = {
  name: 'Figma Matrix · sizes, styles and colors',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="key-icon-story-matrix">
    {keyIconSizes.flatMap((size) => keyIconVisualStyles.map((visualStyle) => <div key={size + visualStyle} className="key-icon-story-row">
      {keyIconColors.map((color) => <KeyIcon key={color} {...{ size, visualStyle, color }} icon={user} />)}
    </div>))}
  </div>,
  play: async ({ canvasElement }: Context) => {
    const icons = { 64: 32, 56: 28, 48: 24, 40: 20, 32: 20 }
    for (const size of keyIconSizes) {
      for (const node of canvasElement.querySelectorAll(`.ads-key-icon--${size}`)) {
        const [box, icon] = [node, node.children[0]].map((part) => part.getBoundingClientRect())
        await expect([box.width, box.height, icon.width, icon.height, icon.left - box.left]).toEqual([size, size, icons[size], icons[size], (size - icons[size]) / 2])
      }
    }
    const looks = keyIconColors.map((color) => getComputedStyle(canvasElement.querySelector(`.ads-key-icon--lighter.ads-key-icon--${color}`)!))
    await expect(new Set(looks.map(({ color }) => color)).size).toBe(keyIconColors.length)
    await expect(new Set(looks.map(({ backgroundColor }) => backgroundColor)).size).toBe(keyIconColors.length)
  },
}

export const Themes: Story = {
  name: 'Theme · light and dark, with payment icons',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <>
    {(['light', 'dark'] as const).map((mode) => <div key={mode} className="key-icon-story-surface" data-color-scope="" data-color-mode={mode}>
      <div className="key-icon-story-matrix">
        {keyIconVisualStyles.map((visualStyle) => <div key={visualStyle} className="key-icon-story-row">
          {keyIconColors.map((color) => <KeyIcon key={color} {...{ visualStyle, color }} icon={user} />)}
        </div>)}
        <div className="key-icon-story-row">{paymentCategories.map((category) => <PaymentIcon key={category} category={category} />)}</div>
      </div>
    </div>)}
  </>,
}

export const Contract: Story = {
  name: 'Test · names and warnings',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="key-icon-story-row">
    <KeyIcon icon={user} aria-label="Person" />
    <PaymentIcon category="water" aria-label="Water" />
    <KeyIcon data-testid="odd" icon={user} {...{ size: 20, color: 'teal', visualStyle: 'filled' } as unknown as { size: 40 }} />
    <PaymentIcon data-testid="other" {...{ category: 'pets', color: 'red' } as unknown as { category: 'tax' }} />
  </div>,
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByRole('img', { name: 'Person' })).toBeVisible()
    await expect(canvas.getByRole('img', { name: 'Water' })).toBeVisible()
    await expect(canvas.getByTestId('odd')).toHaveClass('ads-key-icon--40', 'ads-key-icon--gray', 'ads-key-icon--stroke')
    await expect(canvas.getByTestId('other')).toHaveClass('ads-key-icon--gray', 'ads-key-icon--lighter')
    await expect(getKeyIconIssues({ icon: user, size: 32, color: 'sky' })).toEqual([])
    await expect(getKeyIconIssues({ icon: 'lock-line', size: 20, color: 'teal', visualStyle: 'filled', onClick: fn() })).toHaveLength(5)
    await expect(getPaymentIconIssues({ category: 'rent' })).toEqual([])
    await expect(getPaymentIconIssues({ category: 'pets', color: 'red' })).toHaveLength(2)
  },
}
