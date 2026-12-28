import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { BreadcrumbItem, Breadcrumbs, Icon } from '@joseebasanta/agentic-design-system'
import { breadcrumbItemDefaults } from './Breadcrumbs.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import './Breadcrumbs.stories.css'

const defaultTables = argTableFromDefaults(breadcrumbItemDefaults)
const home = <Icon name="home-smile-2-line" size={20} />

const meta = {
  title: 'Components/Breadcrumbs/BreadcrumbItem',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-breadcrumbitem',
  component: BreadcrumbItem,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'actions'],
  parameters: { layout: 'padded' },
  args: {
    children: 'Home',
    href: '#home',
    leadingIcon: home,
    iconOnly: breadcrumbItemDefaults.iconOnly,
  },
  argTypes: {
    children: { control: 'text' },
    href: { control: 'text' },
    leadingIcon: { control: false },
    iconOnly: { control: 'boolean', table: defaultTables.iconOnly },
  },
  render: (args) => (
    <Breadcrumbs>
      <BreadcrumbItem {...args} />
      <BreadcrumbItem>Reports</BreadcrumbItem>
    </Breadcrumbs>
  ),
} satisfies Meta<typeof BreadcrumbItem>
export default meta
type Story = StoryObj<typeof meta>

/** Always put it inside Breadcrumbs, which adds the list and the dividers. */
export const Playground: Story = { tags: ['!manifest'] }

/** Use `iconOnly` for home, the one icon everyone knows. The name stays for screen readers. */
export const HomeIcon: Story = {
  name: 'Show home as an icon',
  parameters: { controls: { disable: true } },
  render: () => (
    <Breadcrumbs>
      <BreadcrumbItem href="#home" leadingIcon={home} iconOnly>Home</BreadcrumbItem>
      <BreadcrumbItem href="#reports">Reports</BreadcrumbItem>
      <BreadcrumbItem>Sales in March</BreadcrumbItem>
    </Breadcrumbs>
  ),
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

export const StateMatrix: Story = {
  name: 'Figma Matrix · states and content',
  tags: ['test-only', '!manifest'],
  parameters: { controls: { disable: true }, pseudo: { hover: '.breadcrumbs-story-hover', focusVisible: '.breadcrumbs-story-focus' } },
  render: () => <div className="breadcrumbs-story-items">{(['default', 'hover', 'focus', 'active'] as const).flatMap(state => {
    const shared = { href: state === 'active' ? undefined : `#${state}`, className: `breadcrumbs-story-${state}` }
    return [
      <Breadcrumbs key={`${state}-icon`} aria-label={`${state}, icon`}><BreadcrumbItem {...shared} leadingIcon={home} iconOnly>Breadcrumb</BreadcrumbItem></Breadcrumbs>,
      <Breadcrumbs key={`${state}-text`} aria-label={`${state}, text`}><BreadcrumbItem {...shared}>Breadcrumb</BreadcrumbItem></Breadcrumbs>,
      <Breadcrumbs key={`${state}-both`} aria-label={`${state}, icon and text`}><BreadcrumbItem {...shared} leadingIcon={home}>Breadcrumb</BreadcrumbItem></Breadcrumbs>,
    ]
  })}</div>,
  play: async ({ canvas, canvasElement }) => {
    // Every link keeps its name, also when only the icon shows.
    await expect(canvas.getAllByRole('link', { name: 'Breadcrumb' })).toHaveLength(9)
    const [icon, text, both] = [...canvasElement.querySelectorAll('nav')].map(nav => nav.getBoundingClientRect())
    await expect([icon.height, text.height, both.height]).toEqual([20, 20, 20])
    const part = (selector: string) => canvasElement.querySelectorAll('nav')[2].querySelector(selector)!.getBoundingClientRect()
    await expect(part('.ads-breadcrumb-item__label').left - part('.ads-breadcrumb-item__icon').right).toBe(6)
  },
}
