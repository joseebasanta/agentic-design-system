import { useState } from 'react'
import type { ComponentType, ReactNode } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fireEvent, fn, screen, waitFor, within } from 'storybook/test'
import {
  AdsProvider, Button, CommandMenu, CommandMenuFooter, CommandMenuGroup, CommandMenuInput, CommandMenuItem, CommandMenuList,
  Icon, LinkButton,
} from '@joseebasanta/agentic-design-system'
import type { AdsLinkProps, CommandMenuProps } from '@joseebasanta/agentic-design-system'
import { commandMenuDefaults } from './CommandMenu.defaults'
import {
  getCommandMenuGroupIssues, getCommandMenuInputIssues, getCommandMenuIssues, getCommandMenuItemIssues,
} from './CommandMenu.contract'
import { directory, pages, reports } from './CommandMenu.fixtures'
import { argTableFromDefaults } from '../../storybook/argTable'
import { PeopleSearch, ReportFinder, WorkspaceCommandMenu } from './examples'
import type { Person } from './examples'
import './CommandMenu.stories.css'

const defaultTables = argTableFromDefaults(commandMenuDefaults)

const meta = {
  title: 'Components/CommandMenu/CommandMenu',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-commandmenu',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'actions'],
  component: CommandMenu,
  parameters: { layout: 'padded' },
  args: { 'aria-label': commandMenuDefaults['aria-label'], inline: true },
  argTypes: {
    'aria-label': { control: 'text', table: defaultTables['aria-label'] },
    inline: { control: false, table: defaultTables.inline },
    open: { control: false },
    onOpenChange: { control: false },
    children: { control: false },
  },
} satisfies Meta<typeof CommandMenu>
export default meta
type Story = StoryObj<typeof meta>
type Context = StoryContext<CommandMenuProps>

const gallery = { layout: 'padded', controls: { disable: true } }
/** A dialog covers the window, so its preview gets a frame of its own. */
const framed = { ...gallery, docs: { story: { inline: false, height: '640px' } } }

const footer = (
  <CommandMenuFooter>
    Not what you’re looking for? Try the <LinkButton size="small" href="#help">Help Center</LinkButton>
  </CommandMenuFooter>
)

const field = () => screen.getByRole('combobox')
/** The item that Enter runs, as screen readers find it. */
const highlighted = () => {
  const item = document.getElementById(field().getAttribute('aria-activedescendant') ?? '')
  return item?.getAttribute('aria-selected') === 'true' ? item.textContent : undefined
}
/** "No results" or "Searching". Buttons on the page have a status of their own. */
const message = () => within(screen.getByRole('dialog')).getByRole('status')
/** The dialog fades in, so wait until it can be seen. */
const opened = () => waitFor(() => expect(screen.getByRole('dialog')).toBeVisible())
/** Tests stay on the page when they choose a link. */
function stay(node: ReactNode) {
  return <div onClick={(event) => { if ((event.target as Element).closest('a')) event.preventDefault() }}>{node}</div>
}

/** The menu shown in the page, to try the keyboard: type, use the arrow keys, press Enter. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args: CommandMenuProps) => (
    <CommandMenu {...args}>
      <CommandMenuInput label="Search or jump to" shortcut="⌘K" />
      <CommandMenuList>
        <CommandMenuGroup title="Smart prompt examples">
          {['Filter your transactions', 'Issue new cards', 'Send money to recipients'].map((name) =>
            <CommandMenuItem key={name} leadingIcon={<Icon name="sparkling-line" />} onClick={fn()}>{name}</CommandMenuItem>)}
        </CommandMenuGroup>
        <CommandMenuGroup title={`Results (${pages.length})`}
          actions={<LinkButton size="small" appearance="neutral" underline="interaction" href="#all">See all</LinkButton>}>
          {pages.map((page) => <CommandMenuItem key={page.href} href={page.href} leadingIcon={<Icon name={page.icon} />}>{page.name}</CommandMenuItem>)}
        </CommandMenuGroup>
      </CommandMenuList>
      {footer}
    </CommandMenu>
  ),
}

const createInvoice = fn()

/**
 * The most common use: go to a page or run an action from anywhere, with ⌘K or a button.
 * Copy `examples/WorkspaceCommandMenu.tsx`: it is an example, not a package export.
 */
export const SearchAnywhere: Story = {
  name: 'Search or jump anywhere',
  parameters: framed,
  render: () => stay(<WorkspaceCommandMenu pages={[...pages]} actions={[
    { name: 'Create invoice', icon: 'file-text-line', onClick: createInvoice },
    { name: 'Invite people', icon: 'user-add-line', onClick: fn() },
  ]} />),
  play: async ({ canvas, userEvent, step }: Context) => {
    const button = canvas.getByRole('button', { name: 'Search' })
    await step('Open with the button and run an action', async () => {
      await userEvent.click(button)
      await opened()
      await expect(screen.getByRole('dialog')).toHaveAccessibleName('Command menu')
      await expect(field()).toHaveFocus()
      await expect(highlighted()).toBe('Create invoice')
      await userEvent.keyboard('{Enter}')
      await expect(createInvoice).toHaveBeenCalled()
      await expect(screen.queryByRole('dialog')).toBeNull()
      // People continue where they were.
      await expect(button).toHaveFocus()
    })
    await step('Open with Ctrl K, filter, and move', async () => {
      await fireEvent.keyDown(document.body, { key: 'k', ctrlKey: true })
      await opened()
      await expect(field()).toHaveFocus()
      await userEvent.type(field(), 'ops')
      await expect(screen.getAllByRole('option')).toHaveLength(2)
      await expect(highlighted()).toBe('Statements for Ops / Payroll')
      await userEvent.keyboard('{ArrowDown}')
      await expect(highlighted()).toBe('Ops / Payroll')
      // A group without matches hides its title.
      await expect(screen.getByText('Actions')).not.toBeVisible()
    })
    await step('Say when nothing matches', async () => {
      await userEvent.type(field(), 'xyz')
      await expect(message()).toHaveTextContent('Nothing matches “opsxyz”.')
      await expect(field()).toHaveAttribute('aria-expanded', 'false')
      await userEvent.keyboard('{Enter}')
      await expect(field()).toBeVisible()
    })
    await step('Escape closes it, and the next search starts empty', async () => {
      await userEvent.keyboard('{Escape}')
      await expect(screen.queryByRole('dialog')).toBeNull()
      await userEvent.click(button)
      await expect(field()).toHaveValue('')
      await userEvent.click(screen.getByRole('button', { name: 'Close' }))
      await expect(screen.queryByRole('dialog')).toBeNull()
    })
    await step('Opening it again right after closing keeps it open', async () => {
      const dialog = document.querySelector('dialog')!
      button.click()
      await waitFor(() => expect(dialog.open).toBe(true))
      // The browser sends the close event later, when the dialog can be open again.
      const closed = new Promise((resolve) => dialog.addEventListener('close', resolve, { once: true }))
      dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
      await Promise.resolve()
      await expect(dialog.open).toBe(false)
      button.click()
      await closed
      await new Promise((resolve) => setTimeout(resolve, 50))
      await expect(dialog.open).toBe(true)
    })
  },
}

const findPeople = async (query: string): Promise<Person[]> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  if (query === 'offline') throw new Error('No connection')
  return directory.filter(({ name, username }) => `${name} ${username}`.toLowerCase().includes(query.toLowerCase()))
}

function PeopleSearchDemo() {
  const [open, setOpen] = useState(false)
  return <>
    <Button appearance="neutral" visualStyle="stroke" onClick={() => setOpen(true)}>Find a person</Button>
    <PeopleSearch open={open} onOpenChange={setOpen} recent={directory.slice(0, 2)} search={findPeople} />
  </>
}

/**
 * Results that come from a server: set `loading` until they arrive, and show recent ones first.
 * Copy `examples/PeopleSearch.tsx`: it is an example, not a package export.
 */
export const FindAPerson: Story = {
  name: 'Find a person',
  parameters: framed,
  render: () => stay(<PeopleSearchDemo />),
  play: async ({ canvas, userEvent }: Context) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Find a person' }))
    await opened()
    await expect(screen.getByRole('listbox', { name: 'Recent' })).toBeVisible()
    await expect(screen.getByRole('option', { name: 'James Brown @james' })).toBeVisible()
    await userEvent.type(field(), 'le')
    await expect(message()).toHaveTextContent('Searching…')
    await waitFor(() => expect(screen.getByRole('listbox', { name: 'Results (1)' })).toBeVisible(), { timeout: 3000 })
    await expect(highlighted()).toContain('Lena Müller')
    await userEvent.clear(field())
    await userEvent.type(field(), 'offline')
    await waitFor(() => expect(message()).toHaveTextContent('Search is not working right now.'), { timeout: 3000 })
    await userEvent.clear(field())
    await userEvent.keyboard('{Enter}')
    await expect(screen.queryByRole('dialog')).toBeNull()
  },
}

/**
 * Use `inline` on a page made for searching, and `description` when the name is not enough.
 * Copy `examples/ReportFinder.tsx`: it is an example, not a package export.
 */
export const InThePage: Story = {
  name: 'Choose from a list in the page',
  parameters: gallery,
  render: () => <ReportFinder reports={reports} />,
  play: async ({ canvas, userEvent }: Context) => {
    await expect(canvas.getByRole('search', { name: 'Find a report' })).toBeVisible()
    await expect(canvas.queryByRole('button', { name: 'Close' })).toBeNull()
    await userEvent.type(field(), 'owe')
    await expect(canvas.getAllByRole('option')).toHaveLength(1)
    await expect(highlighted()).toContain('Unpaid invoices')
    await userEvent.clear(field())
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

export const Dialog: Story = {
  name: 'Figma Matrix · dialog over the page',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="command-menu-story-page">
    <CommandMenu open onOpenChange={fn()}>
      <CommandMenuInput label="Search or jump to" shortcut="⌘K" />
      <CommandMenuList>
        <CommandMenuGroup title={`Results (${pages.length})`}>
          {pages.map((page) => <CommandMenuItem key={page.href} href={page.href} leadingIcon={<Icon name={page.icon} />}>{page.name}</CommandMenuItem>)}
        </CommandMenuGroup>
      </CommandMenuList>
      {footer}
    </CommandMenu>
  </div>,
  play: async ({ canvasElement }: Context) => {
    const box = (selector: string) => canvasElement.querySelector(selector)!.getBoundingClientRect()
    await waitFor(() => expect(canvasElement.querySelector('dialog')!.getAnimations()).toHaveLength(0))
    // Figma: 600 wide; 48 high rows at both ends; a 16 px title, 40 px items and 16, 8 and 12 px around them.
    const width = box('dialog').width
    await expect(width).toBe(Math.min(600, window.innerWidth - 32))
    await expect([box('.ads-command-menu-input').height, box('.ads-command-menu-group').height]).toEqual([48, 212])
    if (width === 600) await expect(box('.ads-command-menu-footer').height).toBe(48)
    await expect(box('[role=option]').left - box('dialog').left).toBe(8)
  },
}

const closing = fn()
const second = fn()

export const Behavior: Story = {
  name: 'Close, keep open and move with the keyboard and mouse',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: function Render() {
    const [open, setOpen] = useState(true)
    const RouterLink = ({ href, ...props }: AdsLinkProps) => <a {...props} href={href} data-router="" />
    return stay(<AdsProvider linkComponent={RouterLink}>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <CommandMenu open={open} onOpenChange={(next) => { closing(next); setOpen(next) }}>
        <CommandMenuInput label="Search" />
        <CommandMenuList>
          <CommandMenuGroup title="Many">
            <CommandMenuItem keepOpen onClick={second}>Change theme</CommandMenuItem>
            {Array.from({ length: 30 }, (_, index) => <CommandMenuItem key={index} href={`#item-${index}`}>{`Item ${index + 1}`}</CommandMenuItem>)}
          </CommandMenuGroup>
        </CommandMenuList>
      </CommandMenu>
    </AdsProvider>)
  },
  play: async ({ canvas, canvasElement, userEvent, step }: Context) => {
    closing.mockClear()
    second.mockClear()
    const list = () => canvasElement.querySelector<HTMLElement>('.ads-command-menu-list')!
    const visible = (item: HTMLElement) => {
      const [a, b] = [item.getBoundingClientRect(), list().getBoundingClientRect()]
      return a.top >= b.top && a.bottom <= b.bottom
    }
    await step('keepOpen leaves the menu and the focus where they are', async () => {
      await userEvent.click(screen.getByRole('option', { name: 'Change theme' }))
      await expect(second).toHaveBeenCalledTimes(1)
      await expect(closing).not.toHaveBeenCalled()
      await expect(field()).toHaveFocus()
    })
    await step('Up from the first item goes to the last, and scrolls to it', async () => {
      await userEvent.keyboard('{ArrowUp}')
      await expect(highlighted()).toBe('Item 30')
      await expect(visible(screen.getByRole('option', { name: 'Item 30' }))).toBe(true)
      await userEvent.keyboard('{ArrowDown}')
      await expect(highlighted()).toBe('Change theme')
      // The title of the group comes back with its first item.
      await expect(visible(screen.getByText('Many'))).toBe(true)
    })
    await step('The highlight follows the mouse, and there is only one', async () => {
      await userEvent.pointer({ target: screen.getByRole('option', { name: 'Item 2' }) })
      await expect(highlighted()).toBe('Item 2')
      await expect(screen.getAllByRole('option', { selected: true })).toHaveLength(1)
    })
    await step('Keys used while composing text do nothing', async () => {
      await fireEvent.keyDown(field(), { key: 'ArrowDown', isComposing: true })
      await fireEvent.keyDown(field(), { key: 'Escape', isComposing: true })
      await expect(highlighted()).toBe('Item 2')
      await expect(closing).not.toHaveBeenCalled()
      // A key that is still held from opening the menu does not choose.
      await fireEvent.keyDown(field(), { key: 'Enter', repeat: true })
      await expect(closing).not.toHaveBeenCalled()
    })
    await step('A link uses the router. With Ctrl it opens a tab, and the menu stays', async () => {
      const clicks: MouseEvent[] = []
      const link = screen.getByRole('option', { name: 'Item 2' })
      await expect(link).toHaveAttribute('data-router')
      link.addEventListener('click', (event) => clicks.push(event))
      await fireEvent.keyDown(field(), { key: 'Enter', ctrlKey: true })
      await expect(clicks[0].ctrlKey).toBe(true)
      await expect(closing).not.toHaveBeenCalled()
      await fireEvent.keyDown(field(), { key: 'Enter' })
      await expect(clicks).toHaveLength(2)
      await expect(closing).toHaveBeenLastCalledWith(false)
      await expect(screen.queryByRole('dialog')).toBeNull()
    })
    await step('A click on the overlay closes. Dragging out of the search field does not', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Open' }))
      const dialog = screen.getByRole('dialog')
      await fireEvent.mouseDown(field())
      await fireEvent.click(dialog)
      await expect(dialog).toHaveAttribute('open')
      await fireEvent.mouseDown(dialog)
      await fireEvent.click(dialog)
      await expect(screen.queryByRole('dialog')).toBeNull()
    })
    await step('The back gesture closes, and the product decides', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Open' }))
      const dialog = screen.getByRole<HTMLDialogElement>('dialog')
      await fireEvent(dialog, new Event('cancel', { cancelable: true }))
      await expect(dialog.open).toBe(false)
    })
  },
}

export const ThemeSurfaces: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="command-menu-story-themes">{(['gray', 'slate'] as const).flatMap(neutral => (['light', 'dark'] as const).map(mode =>
    <div key={`${neutral}-${mode}`} data-color-scope="" data-color-mode={mode} data-color-brand="blue" data-color-neutral={neutral} className="command-menu-story-theme">
      <CommandMenu inline aria-label={`${neutral} ${mode}`}>
        <CommandMenuInput label="Search or jump to" shortcut="⌘K" />
        <CommandMenuList>
          <CommandMenuGroup title="Results (3)" actions={<LinkButton size="small" appearance="neutral" underline="interaction" href="#all">See all</LinkButton>}>
            <CommandMenuItem href="#cards" leadingIcon={<Icon name="bank-card-line" />} shortcut="⌘C">Your cards</CommandMenuItem>
            <CommandMenuItem href="#payroll" leadingIcon={<Icon name="bank-line" />} sublabel="(4)">Ops / Payroll</CommandMenuItem>
            <CommandMenuItem href="#sales" leadingIcon={<Icon name="dashboard-line" />} description="Orders and income in each country">Sales by region</CommandMenuItem>
          </CommandMenuGroup>
        </CommandMenuList>
        {footer}
      </CommandMenu>
    </div>))}</div>,
}

export const Narrow: Story = {
  name: 'Wrap on a phone and mirror',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="command-menu-story-matrix">{(['ltr', 'rtl'] as const).map(dir =>
    <div key={dir} dir={dir} className="command-menu-story-narrow">
      <CommandMenu inline aria-label={dir}>
        <CommandMenuInput label="Search transactions, payments, or type a command" shortcut="⌘K" />
        <CommandMenuList>
          <CommandMenuGroup title="Results in every workspace you can see (2)" actions={<LinkButton size="small" appearance="neutral" underline="interaction" href="#all">See all</LinkButton>}>
            <CommandMenuItem href="#1" leadingIcon={<Icon name="folder-open-line" />} sublabel="(shared with the whole team)">Statements for Ops / Payroll</CommandMenuItem>
            <CommandMenuItem href="#2" leadingIcon={<Icon name="bank-line" />} description="Annual_financial_report_with_a_very_long_file_name_2026.pdf">Report</CommandMenuItem>
          </CommandMenuGroup>
          <CommandMenuGroup title="Empty">{[]}</CommandMenuGroup>
        </CommandMenuList>
        {footer}
      </CommandMenu>
    </div>)}</div>,
  play: async ({ canvasElement }: Context) => {
    for (const menu of canvasElement.querySelectorAll<HTMLElement>('.ads-command-menu')) {
      await expect(menu.scrollWidth).toBeLessThanOrEqual(320)
      await expect(menu.querySelector('.ads-link-button')!.getBoundingClientRect().height).toBe(24)
      await expect(menu.querySelector('.ads-command-menu-list')!.scrollWidth).toBeLessThanOrEqual(320)
    }
  },
}

export const Contract: Story = {
  name: 'Ignore props it does not have',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => {
    const Untyped = CommandMenuItem as unknown as ComponentType<Record<string, unknown>>
    return <CommandMenu inline aria-label="Untyped code">
      <CommandMenuInput label="Search" />
      <CommandMenuList>
        <CommandMenuGroup aria-label="Results">
          <Untyped active selected size="small" value="one" onSelect={fn()} onClick={fn()}>One</Untyped>
          <Untyped disabled onClick={fn()}>Delete everything</Untyped>
        </CommandMenuGroup>
      </CommandMenuList>
    </CommandMenu>
  },
  play: async ({ canvas }: Context) => {
    const one = canvas.getByRole('option')
    await expect(one).toHaveTextContent('One')
    for (const name of ['active', 'selected', 'size', 'value']) await expect(one).not.toHaveAttribute(name)
    // Never run what the product meant to block.
    await expect(canvas.queryByText('Delete everything')).toBeNull()

    await expect(getCommandMenuIssues({ open: true, onOpenChange: fn() })).toEqual([])
    await expect(getCommandMenuIssues({ inline: true })).toEqual([])
    await expect(getCommandMenuIssues({})[0]).toContain('needs open and onOpenChange')
    await expect(getCommandMenuIssues({ open: true })[0]).toContain('needs onOpenChange')
    await expect(getCommandMenuIssues({ inline: true, open: true })[0]).toContain('open is ignored')
    await expect(getCommandMenuInputIssues({}, false)).toHaveLength(2)
    await expect(getCommandMenuGroupIssues({ 'aria-label': 'Results' }, true)).toEqual([])
    await expect(getCommandMenuGroupIssues({}, false)).toHaveLength(2)
    await expect(getCommandMenuItemIssues({ children: 'Cards', href: '/cards' }, true)).toEqual([])
    await expect(getCommandMenuItemIssues({ disabled: true, onSelect: fn(), leadingIcon: 'a', media: 'b' }, false)).toHaveLength(6)
  },
}
