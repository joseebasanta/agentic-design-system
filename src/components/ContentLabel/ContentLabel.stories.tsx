import { useState } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Avatar, Badge, Button, ContentCard, ContentLabel, Icon, KeyIcon } from '@joseebasanta/agentic-design-system'
import type { ContentLabelProps } from '@joseebasanta/agentic-design-system'
import { contentLabelDefaults } from './ContentLabel.defaults'
import { contentLabelSizes, getContentCardIssues, getContentLabelIssues, headingLevels } from './ContentLabel.contract'
import { people } from '../Avatar/Avatar.fixtures'
import { argTableFromDefaults } from '../../storybook/argTable'
import { ConnectedApps } from './examples'
import './ContentLabel.stories.css'

const defaultTables = argTableFromDefaults(contentLabelDefaults)
const user = <Icon name="user-6-line" />
const photo = (size: 40 | 48 = 40) => <Avatar name={people[0].name} src={people[0].photo} color={people[0].color} size={size} />

const meta = {
  title: 'Components/ContentLabel/ContentLabel',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-contentlabel',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'layout'],
  component: ContentLabel,
  parameters: { layout: 'padded' },
  args: {
    children: 'Notifications', description: 'Choose what you want to hear about.', leadingIcon: 'icon', size: contentLabelDefaults.size,
  },
  argTypes: {
    children: { control: 'text' },
    sublabel: { control: 'text' },
    description: { control: 'text' },
    leadingIcon: { control: 'inline-radio', options: ['none', 'icon'], mapping: { none: undefined, icon: <Icon name="notification-3-line" /> } },
    media: { control: 'inline-radio', options: ['none', 'avatar', 'key icon'], mapping: { none: undefined, avatar: photo(), 'key icon': <KeyIcon icon={user} color="blue" visualStyle="lighter" /> } },
    badge: { control: 'inline-radio', options: ['none', 'badge'], mapping: { none: undefined, badge: <Badge color="blue">New</Badge> } },
    actions: { control: 'inline-radio', options: ['none', 'button'], mapping: { none: undefined, button: <Button size="x-small" appearance="neutral" visualStyle="stroke" onClick={fn()}>Edit</Button> } },
    headingLevel: { control: 'select', options: [undefined, ...headingLevels] },
    size: { control: 'inline-radio', options: contentLabelSizes, table: defaultTables.size },
  },
} satisfies Meta<ContentLabelProps>
export default meta
type Story = StoryObj<ContentLabelProps>
type Context = StoryContext<ContentLabelProps>

/** Try every prop. `media` replaces `leadingIcon`. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => <div className="content-label-story-stack"><ContentLabel {...args} /></div>,
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByText('Notifications')).toBeVisible()
    await expect(canvas.queryByRole('heading')).toBeNull()
  },
}

const gallery = { layout: 'padded', controls: { disable: true } }

function AppsDemo() {
  const [apps, setApps] = useState([
    { id: 'chat', name: 'Team chat', description: 'Send updates to a channel.', icon: 'chat-3-line', color: 'purple', connected: true },
    { id: 'calendar', name: 'Calendar', description: 'Show your free hours.', icon: 'calendar-line', color: 'orange', connected: false },
    { id: 'code', name: 'Code', description: 'Link tasks to pull requests.', icon: 'code-s-slash-line', color: 'blue', connected: false },
  ] as const as Parameters<typeof ConnectedApps>[0]['apps'])
  return <ConnectedApps apps={apps} onToggle={(id) => setApps(apps.map((app) => (app.id === id ? { ...app, connected: !app.connected } : app)))} />
}

/**
 * Settings in rows, with the state and the button at the end. Name each button for screen readers:
 * "Connect Calendar". Full code: `examples/ConnectedApps.tsx`.
 */
export const RowsWithAButton: Story = {
  name: 'Settings with a button',
  parameters: gallery,
  render: () => <AppsDemo />,
  play: async ({ canvas, userEvent }: Context) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Connect Calendar' }))
    await expect(canvas.getByRole('button', { name: 'Disconnect Calendar' })).toHaveFocus()
    await expect(canvas.getAllByText('Connected')).toHaveLength(2)
  },
}

/** `headingLevel` makes the title a real heading, so screen reader users can jump to it. */
export const TitleOfACard: Story = {
  name: 'Title of a card',
  parameters: gallery,
  render: () => <ContentLabel headingLevel={2} leadingIcon={<Icon name="contacts-line" />} description="We only use it to reach you about your account.">
    Contact information
  </ContentLabel>,
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByRole('heading', { level: 2, name: 'Contact information' })).toBeVisible()
  },
}

/** A person with their role. The avatar is not read, because the name is next to it. */
export const Person: Story = {
  name: 'Show a person',
  parameters: gallery,
  render: () => <ul className="content-label-story-stack" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
    {[['Marketing manager', '(You)', 'Owner'], ['HR assistant', undefined, undefined]].map(([role, sublabel, badge], index) => {
      const { name, photo: src, color } = people[index]
      return <li key={name}><ContentLabel media={<Avatar name={name} src={src} color={color} />} sublabel={sublabel} description={role}
        badge={badge && <Badge>{badge}</Badge>}>{name}</ContentLabel></li>
    })}
  </ul>,
  play: async ({ canvas }: Context) => {
    await expect(canvas.queryByRole('img')).toBeNull()
    await expect(canvas.getByText('James Brown')).toBeVisible()
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const text = 'Insert the content description here.'
const newBadge = <Badge size="small" color="blue" visualStyle="light">New</Badge>

export const Matrix: Story = {
  name: 'Figma Matrix · label and card',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="content-label-story-grid">
    {[undefined, user].map((leadingIcon, row) => contentLabelSizes.map((size) => <ContentLabel key={`${row}${size}`} {...{ size, leadingIcon }} sublabel="(Sublabel)" description={text}>Label</ContentLabel>))}
    {contentLabelSizes.map((size) => <ContentLabel key={size} size={size} media={photo(size === 'large' ? 48 : 40)} sublabel="(Sublabel)" description={text}
      badge={<Badge color="blue" visualStyle="light">Badge</Badge>}>Label</ContentLabel>)}
    {[{}, { leadingIcon: user }, { media: photo() }, { media: <span className="content-label-story-logo" /> }].map((props, index) =>
      <ContentCard key={index} {...props} sublabel="(Sublabel)" description={text} badge={newBadge} onDismiss={fn()}>Label</ContentCard>)}
  </div>,
  play: async ({ canvasElement }: Context) => {
    const rects = (node: Element) => [node, ...node.children].map((part) => part.getBoundingClientRect())
    const labels = [...canvasElement.querySelectorAll('.ads-content-label:not(.ads-content-card)')]
    for (const [index, node] of labels.entries()) {
      const height = index % 2 ? 48 : 40
      const [box, first, second] = rects(node)
      await expect(box.height).toBe(height)
      if (index > 1) await expect([first.width, first.height, second.left - first.right]).toEqual([height, height, 14])
    }
    for (const card of canvasElement.querySelectorAll('.ads-content-card')) {
      const [box, first] = rects(card)
      const close = card.querySelector('button .ads-icon')!.getBoundingClientRect()
      await expect([box.height, first.left - box.left, box.right - close.right, close.width]).toEqual([72, 16, 16, 20])
    }
  },
}

export const Themes: Story = {
  name: 'Theme · light and dark',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <>
    {(['light', 'dark'] as const).map((mode) => <div key={mode} className="content-label-story-surface" data-color-scope="" data-color-mode={mode}>
      <div className="content-label-story-stack">
        <ContentLabel leadingIcon={user} sublabel="(Sublabel)" description={text}>Label</ContentLabel>
        <ContentCard media={photo()} sublabel="(Sublabel)" description={text} badge={newBadge} onDismiss={fn()}>Label</ContentCard>
      </div>
    </div>)}
  </>,
}

export const LongText: Story = {
  name: 'Test · long text and right to left',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="content-label-story-narrow">
    <ContentCard leadingIcon={user} sublabel="(Updated yesterday)" badge={newBadge} onDismiss={fn()}
      description="A longer description continues on the next line and never leaves the card.">Quarterly planning workshop</ContentCard>
    <ContentLabel leadingIcon={user} description="Send updates to a channel." badge={<Badge>Connected</Badge>}
      actions={<Button size="x-small" appearance="neutral" visualStyle="stroke" onClick={fn()}>Disconnect</Button>}>Team chat</ContentLabel>
    <div dir="rtl"><ContentCard leadingIcon={user} description="وصف قصير" onDismiss={fn()}>عنوان</ContentCard></div>
  </div>,
  play: async ({ canvasElement }: Context) => {
    const [ltr, rtl] = canvasElement.querySelectorAll('.ads-content-card')
    await expect(ltr.scrollWidth).toBeLessThanOrEqual(240)
    const label = canvasElement.querySelector('.ads-content-label:not(.ads-content-card)')!
    const [text, end] = ['text', 'end'].map((part) => label.querySelector(`.ads-content-label__${part}`)!.getBoundingClientRect())
    // The badge and the button go below the text, so the text keeps its room.
    await expect(end.top).toBeGreaterThanOrEqual(text.bottom)
    await expect(text.width).toBeGreaterThanOrEqual(120)
    await expect(label.scrollWidth).toBeLessThanOrEqual(240)
    await expect(rtl.querySelector('button')!.getBoundingClientRect().left).toBeLessThan(rtl.querySelector('.ads-key-icon')!.getBoundingClientRect().left)
  },
}

export const Contract: Story = {
  name: 'Test · warnings',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <ContentLabel headingLevel={9 as 2} size={'small' as 'medium'} leadingIcon={user}>Label</ContentLabel>,
  play: async ({ canvas, canvasElement }: Context) => {
    await expect(canvas.queryByRole('heading')).toBeNull()
    await expect(canvasElement.querySelector('.ads-key-icon--40')).not.toBeNull()
    await expect(getContentLabelIssues({ children: 'Label', leadingIcon: user, headingLevel: 2, size: 'large' })).toEqual([])
    await expect(getContentLabelIssues({ children: '', leadingIcon: user, media: user, headingLevel: 1, size: 'small', onClick: fn() })).toHaveLength(5)
    await expect(getContentCardIssues({ children: 'Label', onDismiss: fn(), dismissLabel: 'Hide' })).toEqual([])
    await expect(getContentCardIssues({ children: 'Label', dismissLabel: 'Hide', actions: user })).toHaveLength(2)
  },
}
