import { useState } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Avatar, Icon, Tag, TagGroup } from '@joseebasanta/agentic-design-system'
import type { TagDismissProps, TagProps } from '@joseebasanta/agentic-design-system'
import { tagDefaults } from './Tag.defaults'
import { getTagGroupIssues, getTagIssues, tagVisualStyles } from './Tag.contract'
import { people } from '../Avatar/Avatar.fixtures'
import { argTableFromDefaults } from '../../storybook/argTable'
import { ActiveFilters, AddTags, TopicFilter } from './examples'
import './Tag.stories.css'

const defaultTables = argTableFromDefaults(tagDefaults)
const pin = <Icon name="pushpin-fill" />
const [james] = people
const photo = <Avatar name={james!.name} src={james!.photo} color={james!.color} size={20} />
/** Stands in for the flags of your product. */
const flag = (
  <svg viewBox="0 0 30 30" style={{ borderRadius: 'var(--ads-radius-full)' }}>
    <rect width="10" height="30" fill="#002654" /><rect x="10" width="10" height="30" fill="#ffffff" /><rect x="20" width="10" height="30" fill="#ce1126" />
  </svg>
)

const meta = {
  title: 'Components/Tag/Tag',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-tag',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'forms'],
  component: Tag,
  parameters: { layout: 'padded' },
  args: { children: 'Design', visualStyle: tagDefaults.visualStyle, disabled: tagDefaults.disabled, onDismiss: () => {} },
  argTypes: {
    children: { control: 'text' },
    visualStyle: { control: 'inline-radio', options: tagVisualStyles, table: defaultTables.visualStyle },
    sublabel: { control: 'text' },
    leadingIcon: { control: 'inline-radio', options: ['none', 'icon'], mapping: { none: undefined, icon: pin } },
    media: { control: 'inline-radio', options: ['none', 'avatar', 'flag'], mapping: { none: undefined, avatar: photo, flag } },
    dismissLabel: { control: 'text' },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    onDismiss: { control: false }, onClick: { control: false }, href: { control: false },
    'aria-pressed': { control: false, description: 'With `onClick`, when the tag turns a filter on and off. While it is true the tag shows the active look.' },
    ref: { control: false },
  },
} satisfies Meta<TagDismissProps>
export default meta
type Story = StoryObj<TagDismissProps>
type Context = StoryContext<TagDismissProps>

/** Try every prop. The tag has an "x" here, because it has `onDismiss`. */
export const Playground: Story = { tags: ['!manifest'] }

const gallery = { layout: 'padded', controls: { disable: true } }

/**
 * Give each tag `onDismiss`, and people can remove what they added. The focus goes to the next tag.
 * Copy `examples/AddTags.tsx`: it is an example, not a package export.
 */
export const AddAndRemove: Story = {
  name: 'Add tags to something',
  parameters: gallery,
  render: () => <div className="tag-story-field"><AddTags initialTags={['Digital painting', 'Retrowave', 'NFT']} /></div>,
  play: async ({ canvas, userEvent }: Context) => {
    const field = canvas.getByRole('textbox', { name: /Add tags/ })
    await userEvent.type(field, 'retrowave{Enter}')
    await expect(field).toHaveAccessibleDescription(/already in the list/)
    await userEvent.clear(field)
    await userEvent.type(field, 'Pixel art{Enter}')
    await expect(field).toHaveValue('')
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4)
    await expect(canvas.getByText('4 of 8 tags')).toHaveRole('status')

    // From the middle the focus goes to the next one, and from the end to the one before.
    const remove = (name: string) => canvas.getByRole('button', { name: `Remove ${name}` })
    remove('Retrowave').focus()
    await userEvent.keyboard('{Enter}')
    await expect(remove('NFT')).toHaveFocus()
    remove('Pixel art').focus()
    await userEvent.keyboard('{Enter}')
    await expect(remove('NFT')).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(remove('Digital painting')).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(field).toHaveFocus()
    await expect(canvas.queryByRole('list')).not.toBeInTheDocument()

    for (const tag of ['Digital painting', 'Retrowave', 'NFT']) await userEvent.type(field, `${tag}{Enter}`)
    field.blur()
  },
}

/**
 * Set `aria-pressed` to turn a filter on and off. The active look follows. `sublabel` says how many there are.
 * Copy `examples/TopicFilter.tsx`: it is an example, not a package export.
 */
export const FilterByTopic: Story = {
  name: 'Filter by topic',
  parameters: gallery,
  render: () => <TopicFilter articles={[
    { title: 'Choose colors people can read', topic: 'Design' },
    { title: 'Write shorter buttons', topic: 'Writing' },
    { title: 'Name your tokens', topic: 'Design' },
    { title: 'Test with a keyboard', topic: 'Accessibility' },
    { title: 'Say what went wrong', topic: 'Writing' },
  ]} />,
  play: async ({ canvas, userEvent }: Context) => {
    const design = canvas.getByRole('button', { name: 'Design (2)' })
    await expect(design).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(design)
    await expect(design).toHaveAttribute('aria-pressed', 'true')
    await expect(canvas.getByText('2 of 5 articles')).toBeVisible()
  },
}

/**
 * Show what is on above a list, with a picture where it helps: `leadingIcon`, or `media` for an avatar, a flag or a logo.
 * Copy `examples/ActiveFilters.tsx`: it is an example, not a package export.
 */
export const RemoveFilters: Story = {
  name: 'Remove active filters',
  parameters: gallery,
  render: () => <ActiveFilters filters={[
    { name: 'Products', count: 4 },
    { name: 'New customer', icon: <Icon name="user-add-fill" /> },
    { name: 'James Brown', picture: photo },
    { name: 'France', picture: flag },
  ]} />,
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const box = (element: Element) => element.getBoundingClientRect()
const nothing = () => {}
const pictures: Partial<TagProps>[] = [{}, { leadingIcon: pin }, { media: photo }, { media: flag }, { sublabel: '(4)' }]

/** The types of Figma: a row for each look, first without and then with the "x". */
function Looks() {
  return tagVisualStyles.map((visualStyle) => (
    <div key={visualStyle} className="tag-story-stack" data-testid={visualStyle}>
      {(['Default', 'Active', 'Disabled'] as const).map((state) => (
        <div key={state} className="tag-story-looks">
          {pictures.map((picture, index) => (
            <Tag key={index} {...picture as object} visualStyle={visualStyle} disabled={state === 'Disabled'} aria-pressed={state === 'Active'} onClick={nothing}>Tag</Tag>
          ))}
          {state !== 'Active' && pictures.map((picture, index) => (
            <Tag key={index} {...picture as object} visualStyle={visualStyle} disabled={state === 'Disabled'} onDismiss={nothing}>Tag</Tag>
          ))}
        </div>
      ))}
    </div>
  ))
}

export const Matrix: Story = {
  name: 'Figma Matrix · types, states and styles',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="tag-story-stack"><Looks /></div>,
  play: async ({ canvas }: Context) => {
    for (const look of tagVisualStyles) {
      const tags = [...canvas.getByTestId(look).querySelectorAll('.ads-tag')]
      for (const tag of tags) await expect(box(tag).height).toBe(24)
      // Figma: 38, 54, 52 and 68 px wide, with 22 px of text.
      const outside = (tag: Element) => Math.round(box(tag).width - box(tag.querySelector('.ads-tag__text')!).width)
      await expect(outside(tags[0]!)).toBe(16)
      await expect(outside(tags[1]!)).toBe(32)
      const [plain, icon, avatar] = tags.filter((tag) => tag.querySelector('.ads-tag__dismiss'))
      await expect(outside(plain!)).toBe(30)
      await expect(outside(icon!)).toBe(46)
      await expect(box(avatar!.querySelector('.ads-avatar')!).width).toBe(16)
      // The "x" is 24 by 24 px, on the whole end of the tag.
      const cross = box(plain!.querySelector('.ads-tag__dismiss')!)
      await expect([cross.width, cross.height]).toEqual([24, 24])
      await expect(cross.right).toBeCloseTo(box(plain!).right, 0)
    }
  },
}

const pressed = fn()
const dismissed = fn()

export const Elements: Story = {
  name: 'Be a label, a button or a link',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <TagGroup aria-label="Kinds">
      <Tag>Label</Tag>
      <Tag onClick={pressed}>Button</Tag>
      <Tag href="#design" aria-current="page">Link</Tag>
      <Tag onDismiss={dismissed} dismissLabel="Quitar España">España</Tag>
      <Tag disabled onClick={pressed}>Off</Tag>
      <Tag disabled onDismiss={dismissed}>Fixed</Tag>
      {null}
    </TagGroup>
  ),
  play: async ({ canvas, userEvent }: Context) => {
    pressed.mockClear()
    dismissed.mockClear()
    await expect(canvas.getByRole('list', { name: 'Kinds' }).children).toHaveLength(6)
    await userEvent.click(canvas.getByText('Label'))
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Button' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(pressed).toHaveBeenCalledOnce()
    await userEvent.tab()
    const link = canvas.getByRole('link', { name: 'Link' })
    await expect(link).toHaveFocus()
    await expect(link).toHaveAttribute('aria-current', 'page')
    await userEvent.tab()
    const cross = canvas.getByRole('button', { name: 'Quitar España' })
    await expect(cross).toHaveFocus()
    // The ring is around the whole tag, which also shows the active look.
    await expect(getComputedStyle(cross.parentElement!).outlineStyle).toBe('solid')
    await userEvent.keyboard(' ')
    await expect(dismissed).toHaveBeenCalledOnce()
    // Only the "x" removes the tag, not the text.
    await userEvent.click(canvas.getByText('España'))
    await expect(dismissed).toHaveBeenCalledOnce()
    await expect(canvas.getByRole('button', { name: 'Off' })).toBeDisabled()
    await expect(canvas.getByRole('button', { name: 'Remove Fixed' })).toBeDisabled()
    await expect(canvas.getByRole('group')).toHaveAttribute('aria-disabled', 'true')
  },
}

/** The same function each time, so React calls it only when the button appears. */
const focusOnce = (button: HTMLButtonElement | null) => button?.focus()

function Focus() {
  const [names, setNames] = useState(['One', 'Two', 'Three', 'Four'])
  const [asked, setAsked] = useState(false)
  const remove = (name: string) => setNames((all) => all.filter((other) => other !== name))
  return (
    <div className="tag-story-stack">
      <TagGroup aria-label="Numbers">
        {names.map((name) => (
          <Tag key={name} disabled={name === 'Three'} onDismiss={() => (name === 'Four' ? setAsked(true) : remove(name))}>{name}</Tag>
        ))}
      </TagGroup>
      <button type="button" onClick={() => remove('One')}>Remove from outside</button>
      {asked && <button type="button" ref={focusOnce} onClick={() => remove('Four')}>Yes, remove Four</button>}
    </div>
  )
}

export const KeepFocus: Story = {
  name: 'Never take the focus from something else',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <Focus />,
  play: async ({ canvas, userEvent }: Context) => {
    // Skips the tag that nobody can remove.
    canvas.getByRole('button', { name: 'Remove Two' }).focus()
    await userEvent.keyboard('{Enter}')
    const four = canvas.getByRole('button', { name: 'Remove Four' })
    await expect(four).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    const yes = canvas.getByRole('button', { name: 'Yes, remove Four' })
    await expect(yes).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(four).not.toBeInTheDocument()
    await expect(yes).toHaveFocus()
    const outside = canvas.getByRole('button', { name: 'Remove from outside' })
    await userEvent.click(outside)
    await expect(outside).toHaveFocus()
  },
}

const long = 'Department of Transportation and Infrastructure'

export const Narrow: Story = {
  name: 'Wrap long labels, in both directions',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="tag-story-row">
      {(['ltr', 'rtl'] as const).map((dir) => (
        <div key={dir} dir={dir} className="tag-story-narrow">
          <TagGroup aria-label={dir}>
            <Tag leadingIcon={pin} onDismiss={nothing}>{long}</Tag>
            <Tag media={photo} sublabel="(12)" onClick={nothing}>James Brown</Tag>
            <Tag visualStyle="lighter" onDismiss={nothing}>Short</Tag>
            <Tag visualStyle="lighter">name.without.any.space@example.com</Tag>
          </TagGroup>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }: Context) => {
    for (const dir of ['ltr', 'rtl']) {
      const list = canvas.getByRole('list', { name: dir })
      await expect(list.scrollWidth).toBeLessThanOrEqual(160)
      const tag = list.querySelector('.ads-tag')!
      const cross = box(tag.querySelector('.ads-tag__dismiss')!)
      await expect(dir === 'ltr' ? box(tag).right - cross.right : cross.left - box(tag).left).toBeCloseTo(0, 0)
    }
  },
}

export const Themes: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="tag-story-themes">{([['light', 'blue', 'gray'], ['dark', 'blue', 'gray'], ['light', 'orange', 'slate'], ['dark', 'sky', 'slate']] as const).map(([mode, brand, neutral]) =>
    <div key={mode + brand} className="tag-story-theme" data-color-scope="" data-color-mode={mode} data-color-brand={brand} data-color-neutral={neutral}>
      {tagVisualStyles.map((visualStyle) => (
        <TagGroup key={visualStyle} aria-label={`${mode} ${brand} ${visualStyle}`}>
          <Tag visualStyle={visualStyle} sublabel="(4)">Products</Tag>
          <Tag visualStyle={visualStyle} leadingIcon={pin} onClick={nothing}>Pinned</Tag>
          <Tag visualStyle={visualStyle} leadingIcon={pin} aria-pressed onClick={nothing}>On</Tag>
          <Tag visualStyle={visualStyle} media={photo} onDismiss={nothing}>James Brown</Tag>
        </TagGroup>
      ))}
    </div>)}</div>,
}

export const UsageProblems: Story = {
  name: 'Warn about usage problems',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  // Untyped code can pass anything. It must still render.
  render: () => (
    <TagGroup aria-label="Fallback">
      <Tag {...{ children: 'Both', visualStyle: 'gray', onDismiss: nothing, onClick: nothing, href: '#x' } as unknown as TagProps} />
      <Tag {...{ children: 'Not a link', disabled: true, href: '#x', 'aria-disabled': 'true', role: 'group' } as unknown as TagProps} />
    </TagGroup>
  ),
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByText('Both').closest('.ads-tag')).toHaveClass('ads-tag--stroke')
    await expect(canvas.getAllByRole('button')).toHaveLength(1)
    await expect(canvas.queryByRole('link')).not.toBeInTheDocument()

    await expect(getTagIssues({ children: 'Tag', onDismiss: nothing })).toEqual([])
    await expect(getTagIssues({ children: 'Tag', onClick: nothing, 'aria-pressed': true })).toEqual([])
    await expect(getTagIssues({ children: 'Tag', href: '/x' })).toEqual([])
    await expect(getTagIssues({ children: ' ' })[0]).toContain('needs its label')
    await expect(getTagIssues({ children: 'Tag', visualStyle: 'gray' })[0]).toContain('renders as stroke')
    await expect(getTagIssues({ children: 'Tag', leadingIcon: 'a', media: 'b' })[0]).toContain('not both')
    await expect(getTagIssues({ children: 'Tag', onDismiss: nothing, onClick: nothing })[0]).toContain('does one thing')
    await expect(getTagIssues({ children: 'Tag', href: '/x', onClick: nothing })[0]).toContain('is a link')
    await expect(getTagIssues({ children: 'Tag', href: '/x', disabled: true })[0]).toContain('renders as text')
    await expect(getTagIssues({ children: 'Tag', dismissLabel: 'Close' })[0]).toContain('without onDismiss')
    await expect(getTagIssues({ children: 'Tag', 'aria-pressed': true })[0]).toContain('without onClick')
    await expect(getTagIssues({ children: 'Tag', active: true })[0]).toContain('active look follows')
    await expect(getTagGroupIssues({})[0]).toContain('needs an aria-label')
    await expect(getTagGroupIssues({ 'aria-labelledby': 'title' })).toEqual([])
  },
}
