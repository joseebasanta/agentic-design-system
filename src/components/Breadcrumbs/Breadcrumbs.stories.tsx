import type { AnchorHTMLAttributes } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { AdsProvider, BreadcrumbItem, Breadcrumbs, Icon } from '@joseebasanta/agentic-design-system'
import type { BreadcrumbsDivider, BreadcrumbsProps, IconName } from '@joseebasanta/agentic-design-system'
import { breadcrumbsDefaults } from './Breadcrumbs.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { ArticleHeader, FolderPath } from './examples'
import './Breadcrumbs.stories.css'

const defaultTables = argTableFromDefaults(breadcrumbsDefaults)
const icon = (name: IconName) => <Icon name={name} size={20} />

const meta = {
  title: 'Components/Breadcrumbs/Breadcrumbs',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-breadcrumbs',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'actions'],
  component: Breadcrumbs,
  parameters: { layout: 'padded' },
  args: {
    divider: breadcrumbsDefaults.divider,
    'aria-label': breadcrumbsDefaults['aria-label'],
  },
  argTypes: {
    divider: { control: 'inline-radio', options: ['arrow', 'slash', 'dot'], table: defaultTables.divider },
    'aria-label': { control: 'text', table: defaultTables['aria-label'] },
    children: { control: false },
  },
} satisfies Meta<BreadcrumbsProps>
export default meta
type Story = StoryObj<BreadcrumbsProps>

const gallery = { layout: 'padded', controls: { disable: true } }

/** Try the three dividers. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => (
    <Breadcrumbs {...args}>
      <BreadcrumbItem href="#home" leadingIcon={icon('home-smile-2-line')} iconOnly>Home</BreadcrumbItem>
      <BreadcrumbItem href="#blog">Blog</BreadcrumbItem>
      <BreadcrumbItem>The power of minimalism in design</BreadcrumbItem>
    </Breadcrumbs>
  ),
}

/**
 * Put it right above the page title. The last level is the current page: same words as the title,
 * no link. Copy `examples/ArticleHeader.tsx`: it is an example, not a package export.
 */
export const AboveTitle: Story = {
  name: 'Show where an article is',
  parameters: gallery,
  render: () => <ArticleHeader />,
  play: async ({ canvas, userEvent }: StoryContext<BreadcrumbsProps>) => {
    const nav = canvas.getByRole('navigation', { name: 'Breadcrumbs' })
    await expect(nav.querySelectorAll('ol > li')).toHaveLength(3)
    await expect(canvas.getAllByRole('link').map(link => link.textContent)).toEqual(['Home', 'Blog'])
    const current = nav.querySelector('[aria-current="page"]')!
    await expect(current).toHaveTextContent('The power of minimalism in design')
    await userEvent.tab()
    await expect(canvas.getByRole('link', { name: 'Home' })).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole('link', { name: 'Blog' })).toHaveFocus()
    await userEvent.tab()
    await expect(nav.contains(document.activeElement)).toBe(false)
  },
}

/** Add icons when each level already has one in the menu. Give every level an icon, or none except home. */
export const WithIcons: Story = {
  name: 'Match the icons of the menu',
  parameters: gallery,
  render: () => (
    <Breadcrumbs>
      <BreadcrumbItem href="#settings" leadingIcon={icon('settings-2-line')}>Settings</BreadcrumbItem>
      <BreadcrumbItem href="#notifications" leadingIcon={icon('notification-3-line')}>Notifications</BreadcrumbItem>
      <BreadcrumbItem leadingIcon={icon('mail-line')}>Email notifications</BreadcrumbItem>
    </Breadcrumbs>
  ),
}

/**
 * Build the path from data, such as folders. A slash looks like a file path.
 * Copy `examples/FolderPath.tsx`: it is an example, not a package export.
 */
export const FromData: Story = {
  name: 'Show the path to a folder',
  parameters: gallery,
  render: () => (
    <FolderPath folders={[
      { id: 'team', name: 'Team files' },
      { id: 'brand', name: 'Brand' },
      { id: 'photos', name: 'Photos' },
      { id: '2026', name: '2026' },
    ]} />
  ),
  play: async ({ canvas }: StoryContext<BreadcrumbsProps>) => {
    await expect(canvas.getByRole('navigation', { name: 'Folder path' })).toHaveTextContent('Team files/Brand/Photos/2026')
    await expect(canvas.getAllByRole('link')).toHaveLength(3)
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const dividers: BreadcrumbsDivider[] = ['arrow', 'slash', 'dot']

export const DividerMatrix: Story = {
  name: 'Figma Matrix · dividers and quantity',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="breadcrumbs-story-stack">{[5, 4, 3].flatMap(quantity => dividers.map(divider =>
    <Breadcrumbs key={`${quantity}-${divider}`} divider={divider} aria-label={`${quantity} levels, ${divider}`}>
      {Array.from({ length: quantity }, (_, index) =>
        <BreadcrumbItem key={index} href={`#level-${index}`} leadingIcon={icon('home-smile-2-line')}>Breadcrumb</BreadcrumbItem>)}
    </Breadcrumbs>))}</div>,
  play: async ({ canvasElement }) => {
    // Figma: 20 px high, a 20 px divider, and 6 px between every part.
    for (const nav of canvasElement.querySelectorAll('nav')) {
      await expect(nav.getBoundingClientRect().height).toBe(20)
      for (const level of [...nav.querySelectorAll('li')].slice(0, -1)) {
        const text = level.querySelector('.ads-breadcrumb-item__label')!.getBoundingClientRect()
        const mark = level.querySelector('.ads-breadcrumbs__divider')!.getBoundingClientRect()
        const next = level.nextElementSibling!.querySelector('.ads-breadcrumb-item__icon')!.getBoundingClientRect()
        await expect([mark.left - text.right, mark.width, next.left - mark.right].map(Math.round)).toEqual([6, 20, 6])
      }
    }
    // WCAG 2.2 target size: every link is at least 24 by 24 px.
    for (const link of canvasElement.querySelectorAll('a')) {
      const box = link.getBoundingClientRect()
      await expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(24)
    }
  },
}

export const ThemeSurfaces: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="breadcrumbs-story-themes">{(['gray', 'slate'] as const).flatMap(neutral => (['light', 'dark'] as const).map(mode =>
    <div key={`${neutral}-${mode}`} data-color-scope="" data-color-mode={mode} data-color-brand="blue" data-color-neutral={neutral} className="breadcrumbs-story-theme">
      {dividers.map(divider =>
        <Breadcrumbs key={divider} divider={divider} aria-label={`${neutral} ${mode} ${divider}`}>
          <BreadcrumbItem href="#home" leadingIcon={icon('home-smile-2-line')} iconOnly>Home</BreadcrumbItem>
          <BreadcrumbItem href="#settings" leadingIcon={icon('settings-2-line')}>Settings</BreadcrumbItem>
          <BreadcrumbItem leadingIcon={icon('mail-line')}>Email notifications</BreadcrumbItem>
        </Breadcrumbs>)}
    </div>))}</div>,
}

/** Nothing is cut off: levels move to the next line, and a long name wraps. Arrows point the other way in right-to-left text. */
export const Wrapping: Story = {
  name: 'Wrap long paths and mirror in right-to-left',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="breadcrumbs-story-stack">
    <div style={{ inlineSize: 320 }}>
      <Breadcrumbs aria-label="Narrow">
        <BreadcrumbItem href="#home" leadingIcon={icon('home-smile-2-line')} iconOnly>Home</BreadcrumbItem>
        <BreadcrumbItem href="#accommodation">Accommodation</BreadcrumbItem>
        <BreadcrumbItem href="#spain">Spain</BreadcrumbItem>
        <BreadcrumbItem href="#seville">Seville</BreadcrumbItem>
        <BreadcrumbItem>Apartments with a terrace near the old town and the river</BreadcrumbItem>
      </Breadcrumbs>
    </div>
    <div dir="rtl" style={{ inlineSize: 320 }}>
      <Breadcrumbs aria-label="Right to left">
        <BreadcrumbItem href="#home-rtl" leadingIcon={icon('home-smile-2-line')} iconOnly>Home</BreadcrumbItem>
        <BreadcrumbItem href="#blog-rtl">Blog</BreadcrumbItem>
        <BreadcrumbItem>Design</BreadcrumbItem>
      </Breadcrumbs>
    </div>
  </div>,
  play: async ({ canvas }: StoryContext<BreadcrumbsProps>) => {
    const narrow = canvas.getByRole('navigation', { name: 'Narrow' })
    await expect(narrow.scrollWidth).toBeLessThanOrEqual(320)
    await expect(narrow.getBoundingClientRect().height).toBeGreaterThan(40)
    const arrow = (name: string) => getComputedStyle(canvas.getByRole('navigation', { name }).querySelector('.ads-breadcrumbs__divider .ads-icon')!).transform
    await expect(arrow('Narrow')).toBe('none')
    await expect(arrow('Right to left')).toBe('matrix(-1, 0, 0, 1, 0, 0)')
  },
}

function RouterLink({ children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a {...props} data-router="">{children}</a>
}

/** Levels in a fragment still get one list item each, and links go through the app's router. */
export const Composition: Story = {
  name: 'Use the app router and grouped levels',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <AdsProvider linkComponent={RouterLink}>
    <Breadcrumbs>
      <BreadcrumbItem href="#projects">Projects</BreadcrumbItem>
      <>
        <BreadcrumbItem href="#website">Website</BreadcrumbItem>
        {false}
        <BreadcrumbItem>Archive</BreadcrumbItem>
      </>
    </Breadcrumbs>
  </AdsProvider>,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvasElement.querySelectorAll('li')).toHaveLength(3)
    for (const link of canvas.getAllByRole('link')) await expect(link).toHaveAttribute('data-router')
    await expect(canvasElement.querySelectorAll('[aria-current]')).toHaveLength(1)
    await expect(canvas.getByText('Archive').closest('a')).toHaveAttribute('aria-current', 'page')
  },
}
