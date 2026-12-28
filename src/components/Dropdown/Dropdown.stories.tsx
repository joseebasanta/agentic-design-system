import { StrictMode, useState } from 'react'
import type { ComponentType, ReactNode } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fireEvent, fn, screen, waitFor, within } from 'storybook/test'
import {
  Avatar, Badge, Button, Drawer, DrawerBody, DrawerHeader, DrawerSection, Dropdown, DropdownGroup, DropdownItem, DropdownSearch, Icon,
} from '@joseebasanta/agentic-design-system'
import type { DropdownItemProps, DropdownProps } from '@joseebasanta/agentic-design-system'
import { argTableFromDefaults } from '../../storybook/argTable'
import {
  getDropdownAnchorIssues, getDropdownGroupIssues, getDropdownIssues, getDropdownItemIssues, getDropdownSearchIssues,
} from './Dropdown.contract'
import { dropdownDefaults } from './Dropdown.defaults'
import { DropdownDemo } from './Dropdown.fixtures'
import { AccountMenu, ChooseChannels, SwitchWorkspace } from './examples'
import './Dropdown.stories.css'

const defaultTables = argTableFromDefaults(dropdownDefaults)

const meta = {
  title: 'Components/Dropdown/Dropdown',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-dropdown',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'actions'],
  component: Dropdown,
  // The menu opens over the page, so its preview gets a frame of its own.
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '340px' } } },
  args: { open: false, onOpenChange: fn(), anchor: { current: null } },
  argTypes: {
    align: { control: 'inline-radio', options: ['start', 'end'], table: defaultTables.align },
    emptyMessage: { control: 'text', table: defaultTables.emptyMessage },
    footer: { control: 'text' },
    'aria-label': { control: 'text' },
    open: { control: false },
    onOpenChange: { control: false },
    anchor: { control: false },
    search: { control: false },
    children: { control: false },
    ref: { control: false },
  },
} satisfies Meta<typeof Dropdown>
export default meta
type Story = StoryObj<typeof meta>
type Context = StoryContext<DropdownProps>

const framed = (height: string) => ({ layout: 'padded', controls: { disable: true }, docs: { story: { inline: false, height } } })
const gallery = { layout: 'padded', controls: { disable: true } }

const menu = () => screen.getByRole('menu')
const item = (name: string | RegExp) => within(menu()).getByRole('menuitem', { name })
const choice = (name: string | RegExp) => within(menu()).getByRole('menuitemcheckbox', { name })
/** It fades in. */
const visible = () => waitFor(() => expect(menu()).toBeVisible())
const closed = () => expect(screen.queryByRole('menu')).toBeNull()

/** The actions behind one button. Choose one, press Escape or click outside to close it. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: ({ open, onOpenChange, anchor: _anchor, ...args }: DropdownProps) => (
    <DropdownDemo key={String(open)} button="Create" {...args} initialOpen={open} onOpenChange={onOpenChange}>
      <DropdownGroup>
        <DropdownItem leadingIcon={<Icon name="add-line" />} shortcut="⌘N" onClick={() => {}}>New post</DropdownItem>
        <DropdownItem leadingIcon={<Icon name="file-text-line" />} trailingIcon={<Icon name="arrow-right-s-line" />} onClick={() => {}}>From a template</DropdownItem>
      </DropdownGroup>
      <DropdownGroup>
        <DropdownItem leadingIcon={<Icon name="links-line" />} onClick={() => {}}>Import from a file</DropdownItem>
        <DropdownItem leadingIcon={<Icon name="drive-line" />} disabled onClick={() => {}}>Import from Google Drive</DropdownItem>
      </DropdownGroup>
    </DropdownDemo>
  ),
}

const logOut = fn()

function AccountDemo() {
  const [dark, setDark] = useState(false)
  return <AccountMenu person={{ name: 'Wei Chen', email: 'wei@example.com' }} darkMode={dark} onDarkModeChange={setDark} onLogOut={logOut} />
}

/**
 * Everything about the account, behind one button. The most common use.
 * Copy `examples/AccountMenu.tsx`: it is an example, not a package export.
 */
export const Account: Story = {
  name: 'Open the account menu',
  parameters: framed('560px'),
  render: () => <AccountDemo />,
  play: async ({ canvas, userEvent, step }: Context) => {
    logOut.mockClear()
    const button = canvas.getByRole('button', { name: 'Account' })
    await step('The menu has the name of its button', async () => {
      await userEvent.click(button)
      await expect(menu()).toHaveAccessibleName('Account')
      await expect(menu()).toContainElement(document.activeElement as HTMLElement)
      await expect(button).toHaveAttribute('aria-expanded', 'true')
      await visible()
      await expect(within(menu()).getByRole('group', { name: 'Support' })).toBeVisible()
      await expect(item('Free plan 12,000 views Upgrade')).toHaveAttribute('href', '#plans')
    })
    await step('A switch keeps it open', async () => {
      await userEvent.click(choice('Dark mode'))
      await expect(choice('Dark mode')).toBeChecked()
    })
    await step('An action closes it, and focus goes back', async () => {
      await userEvent.click(item('Log out'))
      await expect(logOut).toHaveBeenCalledOnce()
      await closed()
      await expect(button).toHaveFocus()
    })
  },
}

const add = fn()
const workspaces = [
  ['Apex Tech', 24], ['Catalyst', 8], ['Phoenix', 12], ['Synergy HR', 31], ['Solaris', 5], ['Wellness Works', 17], ['Horizon Labs', 42], ['Northwind', 3],
].map(([name, members]) => ({ name: String(name), members: Number(members) }))

function WorkspaceDemo() {
  const [current, setCurrent] = useState('Apex Tech')
  return <SwitchWorkspace workspaces={workspaces} current={current} onSwitch={setCurrent} onAdd={add} />
}

/**
 * A long list with a search field on top, and a button for the whole list below.
 * Copy `examples/SwitchWorkspace.tsx`: it is an example, not a package export.
 */
export const SearchAList: Story = {
  name: 'Search a long list',
  parameters: framed('520px'),
  render: () => <WorkspaceDemo />,
  play: async ({ canvas, userEvent, step }: Context) => {
    add.mockClear()
    await userEvent.click(canvas.getByRole('button', { name: 'Apex Tech' }))
    const field = screen.getByRole('searchbox', { name: 'Search workspaces' })
    await step('Focus starts in the field, and the arrow keys go to the list', async () => {
      await expect(field).toHaveFocus()
      await userEvent.type(field, 'so')
      await expect(within(menu()).getAllByRole('menuitem')).toHaveLength(1)
      await userEvent.keyboard('{ArrowDown}')
      await expect(item(/Solaris/)).toHaveFocus()
      await userEvent.keyboard('{ArrowUp}')
      await expect(field).toHaveFocus()
    })
    await step('It says when nothing is left, and the field can be emptied', async () => {
      await userEvent.type(field, 'x')
      await closed()
      await expect(screen.getByText('No workspace matches "sox".')).toBeVisible()
      await userEvent.click(screen.getByRole('button', { name: 'Clear search' }))
      await expect(field).toHaveValue('')
      await expect(field).toHaveFocus()
      await expect(within(menu()).getAllByRole('menuitem')).toHaveLength(8)
    })
    await step('Tab goes from the field to the list and the footer', async () => {
      await userEvent.tab()
      await expect(item(/Apex Tech/)).toHaveFocus()
      await userEvent.tab()
      await expect(screen.getByRole('button', { name: 'Add workspace' })).toHaveFocus()
      await userEvent.tab({ shift: true })
      await expect(item(/Apex Tech/)).toHaveFocus()
    })
    await step('Choose one', async () => {
      await userEvent.click(item(/Phoenix/))
      await closed()
      await expect(canvas.getByRole('button', { name: 'Phoenix' })).toHaveFocus()
    })
  },
}

function ChannelsDemo() {
  const [value, setValue] = useState(['YouTube'])
  return <ChooseChannels value={value} onValueChange={setValue} groups={{ 'Social media': ['Google', 'YouTube', 'Instagram'], Direct: ['Email', 'Text message'] }} />
}

/**
 * Pick several things. The menu stays open until people close it.
 * Copy `examples/ChooseChannels.tsx`: it is an example, not a package export.
 */
export const PickSeveral: Story = {
  name: 'Pick several things',
  parameters: framed('360px'),
  render: () => <ChannelsDemo />,
  play: async ({ canvas, userEvent }: Context) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Channels (1)' }))
    await expect(choice('YouTube')).toBeChecked()
    await userEvent.click(choice('Email'))
    await userEvent.click(choice('YouTube'))
    await expect(choice('YouTube')).not.toBeChecked()
    await expect(choice('Email')).toBeChecked()
    await userEvent.keyboard('{Escape}')
    await closed()
    await expect(canvas.getByRole('button', { name: 'Channels (1)' })).toHaveFocus()
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const globe = <Icon name="global-line" />
/** A card logo, wider than high. */
const card = <svg viewBox="0 0 26 20" width="26" height="20"><rect width="26" height="20" rx="4" fill="#1f1f1f" /><circle cx="10" cy="10" r="6" fill="#eb001b" /><circle cx="16" cy="10" r="6" fill="#f79e1b" /></svg>
const pro = <Badge color="blue">Badge</Badge>
const rows: DropdownItemProps[] = [
  { children: 'Icon', leadingIcon: globe },
  { children: 'Avatar', media: <Avatar size={20} name="James Brown" />, sublabel: '@james' },
  { children: 'Card', media: card, badge: pro },
  { children: 'Shortcut', leadingIcon: globe, shortcut: '⌘1' },
  { children: 'Right icon', leadingIcon: globe, trailingIcon: <Icon name="arrow-right-s-line" /> },
  { children: 'Button', leadingIcon: globe, actionLabel: 'Manage' },
  { children: 'Checkbox off', checked: false },
  { children: 'Checkbox on', checked: true },
  { children: 'Switch off', leadingIcon: globe, checked: false, control: 'switch' },
  { children: 'Switch on', leadingIcon: globe, checked: true, control: 'switch' },
]
const highRows: DropdownItemProps[] = [
  { children: 'Icon', leadingIcon: globe, description: 'Descriptions' },
  { children: 'Avatar', media: <Avatar size={40} name="James Brown" />, sublabel: '(Sublabel)', description: 'Descriptions' },
  { children: 'Card', media: card, badge: pro, description: 'Descriptions' },
  { children: 'Shortcut', leadingIcon: globe, shortcut: '⌘1', description: 'Descriptions' },
  { children: 'Right icon', leadingIcon: globe, trailingIcon: <Icon name="arrow-right-s-line" />, description: 'Descriptions' },
  { children: 'Button', actionLabel: 'Manage', description: 'Your account has 2 GB storage' },
  { children: 'Checkbox', checked: true, description: 'Descriptions' },
  { children: 'Switch', leadingIcon: globe, checked: true, control: 'switch', description: 'Descriptions' },
]
const toItem = (props: DropdownItemProps, disabled = false) => (
  <DropdownItem key={props.children} {...props} disabled={disabled} {...(props.checked === undefined ? { onClick: fn() } : { onCheckedChange: fn() })} />
)
const Spot = ({ left, top = 0, children }: { left: number; top?: number; children: ReactNode }) => (
  <div className="dropdown-story-spot" style={{ insetInlineStart: left, insetBlockStart: top }}>{children}</div>
)

export const Matrix: Story = {
  name: 'Figma Matrix · items, search and footer',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="dropdown-story-page">
    <Spot left={16}><DropdownDemo initialOpen aria-label="Low rows">{rows.map((row) => toItem(row))}</DropdownDemo></Spot>
    <Spot left={336}><DropdownDemo initialOpen aria-label="High rows">{highRows.map((row) => toItem(row))}</DropdownDemo></Spot>
    <Spot left={656}><DropdownDemo initialOpen aria-label="Disabled rows">{[...rows.slice(0, 6), rows[7]!, rows[9]!, highRows[0]!, highRows[2]!, highRows[5]!].map((row) => toItem({ ...row, children: `Off ${row.children}` }, true))}</DropdownDemo></Spot>
    <Spot left={976}>
      <DropdownDemo initialOpen aria-label="Groups" search={<DropdownSearch label="Search…" value="" onChange={fn()} />}
        footer={<Button size="x-small" appearance="neutral" visualStyle="stroke" fullWidth leadingIcon={<Icon name="add-line" size={20} />} onClick={fn()}>Add workspace</Button>}>
        <DropdownGroup><DropdownItem onClick={fn()}>One</DropdownItem></DropdownGroup>
        <DropdownGroup title="Empty">{null}</DropdownGroup>
        <DropdownGroup title="Support"><DropdownItem onClick={fn()}>Two</DropdownItem></DropdownGroup>
        <DropdownGroup><DropdownItem onClick={fn()}>Three</DropdownItem></DropdownGroup>
      </DropdownDemo>
    </Spot>
    <Spot left={976} top={420}>
      <DropdownDemo initialOpen aria-label="Text" search={<DropdownSearch label="Search…" value="Search…" onChange={fn()} />} footer="v.1.5.69 · Terms & Conditions">
        <DropdownItem onClick={fn()}>One</DropdownItem>
      </DropdownDemo>
    </Spot>
  </div>,
  play: async ({ canvasElement }: Context) => {
    const panels = [...document.querySelectorAll<HTMLElement>('.ads-dropdown')]
    await expect(panels.map((panel) => panel.offsetWidth)).toEqual([300, 300, 300, 300, 300])
    const heights = (panel: HTMLElement) => [...new Set([...panel.querySelectorAll('.ads-dropdown-item')].map((row) => row.getBoundingClientRect().height))]
    await expect(heights(panels[0]!)).toEqual([36])
    await expect(heights(panels[1]!)).toEqual([56])
    // The items are 4 px apart, in 8 px of space: 10 of 36, as in the blocks.
    await expect(panels[0]!.offsetHeight).toBe(10 * 36 + 9 * 4 + 16)
    // Figma: search 36, line 4, item 36, title 24, item 36, line 4, item 36, footer 48, with 4 between them.
    await expect(panels[3]!.offsetHeight).toBe(36 + 4 + 36 + 24 + 36 + 4 + 36 + 48 + 7 * 4 + 16)
    await expect(screen.queryByRole('group', { name: 'Empty' })).toBeNull()
    const button = canvasElement.querySelector('button')!.getBoundingClientRect()
    const first = panels[0]!.getBoundingClientRect()
    await expect([first.top - button.bottom, first.left - button.left]).toEqual([10, 0])
  },
}

export const Themes: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="dropdown-story-themes">{([['light', 'blue', 'gray'], ['light', 'orange', 'slate'], ['dark', 'blue', 'gray'], ['dark', 'sky', 'slate']] as const).map(([mode, brand, neutral]) =>
    <div key={mode + brand} data-color-scope="" data-color-mode={mode} data-color-brand={brand} data-color-neutral={neutral} className="dropdown-story-theme">
      <DropdownDemo initialOpen aria-label={`${mode} ${brand}`} footer="v.1.5.69">
        <DropdownGroup>{[highRows[1]!, highRows[5]!].map((row) => toItem(row))}</DropdownGroup>
        <DropdownGroup title="Support">{[rows[1]!, rows[3]!, rows[5]!, rows[6]!, rows[7]!, rows[8]!].map((row) => toItem({ ...row, children: `${row.children} 2` }))}</DropdownGroup>
      </DropdownDemo>
    </div>)}</div>,
}

const change = fn()
const choose = fn()

export const Keyboard: Story = {
  name: 'Keys, closing and opening again',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <StrictMode>
    <DropdownDemo button="Actions" onOpenChange={change}>
      <DropdownItem href="#rename" onClick={(event) => { event.preventDefault(); choose('rename') }}>Rename</DropdownItem>
      <DropdownItem onClick={() => choose('remove')} disabled>Remove</DropdownItem>
      <DropdownItem onClick={() => choose('share')}>Share</DropdownItem>
      <DropdownItem onClick={() => choose('show')}>Show</DropdownItem>
    </DropdownDemo>
    <Button size="small" onClick={() => {}}>Next</Button>
  </StrictMode>,
  play: async ({ canvas, userEvent, step }: Context) => {
    choose.mockClear()
    const button = canvas.getByRole('button', { name: 'Actions' })
    await step('Enter opens it on the first item, and the arrow keys go around', async () => {
      await userEvent.tab()
      await userEvent.keyboard('{Enter}')
      await expect(item('Rename')).toHaveFocus()
      await userEvent.keyboard('{ArrowUp}')
      await expect(item('Show')).toHaveFocus()
      await userEvent.keyboard('{ArrowDown}')
      await expect(item('Rename')).toHaveFocus()
      await userEvent.keyboard('{End}')
      await expect(item('Show')).toHaveFocus()
      await userEvent.keyboard('{Home}')
      await expect(item('Rename')).toHaveFocus()
    })
    await step('A letter goes to the next item, and more letters to the exact one', async () => {
      await userEvent.keyboard('s')
      await expect(item('Share')).toHaveFocus()
      await userEvent.keyboard('s')
      await expect(item('Show')).toHaveFocus()
      await new Promise((resolve) => setTimeout(resolve, 550))
      await userEvent.keyboard('re')
      await expect(item('Rename')).toHaveFocus()
      await userEvent.keyboard('m')
      await expect(item('Remove')).toHaveFocus()
    })
    await step('A disabled item can be found but not used', async () => {
      await userEvent.keyboard('{Enter}')
      await userEvent.click(item('Remove'))
      await expect(choose).not.toHaveBeenCalled()
      await visible()
    })
    await step('Space uses a link too. Holding a key does nothing', async () => {
      await userEvent.keyboard('{Home}')
      await expect(await fireEvent.keyDown(item('Rename'), { key: 'Enter', repeat: true })).toBe(false)
      await userEvent.keyboard(' ')
      await expect(choose).toHaveBeenLastCalledWith('rename')
      await closed()
      await expect(button).toHaveFocus()
    })
    await step('Tab closes it and goes on', async () => {
      await userEvent.click(button)
      await expect(menu()).toContainElement(document.activeElement as HTMLElement)
      await userEvent.tab()
      await closed()
      await expect(document.activeElement).not.toBe(document.body)
    })
    await step('The button and a click outside close it. It opens again right after', async () => {
      await userEvent.click(button)
      await userEvent.click(button)
      await closed()
      await userEvent.click(button)
      await visible()
      await userEvent.click(canvas.getByRole('button', { name: 'Next' }))
      await closed()
      await expect(canvas.getByRole('button', { name: 'Next' })).toHaveFocus()
      await expect(change).toHaveBeenLastCalledWith(false)
      await userEvent.click(button)
      await visible()
    })
  },
}

export const Placement: Story = {
  name: 'Stay in the window, also inside a drawer',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: function Render() {
    const [open, setOpen] = useState(true)
    return <div className="dropdown-story-page">
      <Spot left={600} top={700}><DropdownDemo initialOpen align="end" button="Low on the page">{workspaces.map(({ name }) => <DropdownItem key={name} onClick={fn()}>{name}</DropdownItem>)}</DropdownDemo></Spot>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerHeader title="Long names" />
        <DrawerBody><DrawerSection>
          <DropdownDemo initialOpen button="More">
            <DropdownItem description="A long description also continues on the next line instead of being cut off" leadingIcon={globe} onClick={fn()}>A name that needs more than one line in a menu</DropdownItem>
            {Array.from({ length: 24 }, (_, index) => <DropdownItem key={index} onClick={fn()}>{`Item ${index + 1}`}</DropdownItem>)}
          </DropdownDemo>
        </DrawerSection></DrawerBody>
      </Drawer>
    </div>
  },
  play: async ({ userEvent, step }: Context) => {
    const panels = [...document.querySelectorAll<HTMLElement>('.ads-dropdown')]
    const low = panels.find((panel) => panel.textContent.includes('Phoenix'))!
    const long = panels.find((panel) => panel.textContent.includes('Item 24'))!
    await step('It opens above when there is no room below', async () => {
      const button = screen.getByText('Low on the page').closest('button')!.getBoundingClientRect()
      const box = low.getBoundingClientRect()
      if (window.innerHeight >= 800) await expect(Math.round(button.top - box.bottom)).toBe(10)
      if (window.innerWidth >= 1000) await expect(Math.round(box.right - button.right)).toBe(0)
    })
    await step('A long menu scrolls, and the last item can be reached', async () => {
      // The drawer slides in, and the menu follows its button when it is opened again.
      await waitFor(() => expect(screen.getByRole('dialog').getAnimations()).toHaveLength(0))
      const button = screen.getByText('More').closest('button')!
      if (long.matches(':popover-open')) await userEvent.click(button)
      await userEvent.click(button)
      await userEvent.keyboard('{End}')
      await expect(screen.getByRole('menuitem', { name: 'Item 24' })).toHaveFocus()
      const box = long.getBoundingClientRect()
      await expect(box.bottom).toBeLessThanOrEqual(window.innerHeight - 8)
      await expect(box.right).toBeLessThanOrEqual(window.innerWidth - 8)
      await expect(screen.getByRole('menuitem', { name: 'Item 24' }).getBoundingClientRect().bottom).toBeLessThanOrEqual(box.bottom)
    })
    await step('Escape closes only the menu', async () => {
      await userEvent.keyboard('{Escape}')
      await expect(long.matches(':popover-open')).toBe(false)
      await expect(screen.getByRole<HTMLDialogElement>('dialog').open).toBe(true)
      await userEvent.click(screen.getByText('More').closest('button')!)
    })
  },
}

export const Contract: Story = {
  name: 'Mistakes in untyped code',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => {
    const Untyped = Dropdown as unknown as ComponentType<Record<string, unknown>>
    const UntypedItem = DropdownItem as unknown as ComponentType<Record<string, unknown>>
    return <Untyped open trigger="Menu" aria-label="Help"><UntypedItem size="large" onSelect={fn()} href="#help" checked>Call us</UntypedItem></Untyped>
  },
  play: async ({ userEvent }: Context) => {
    await expect(menu()).toHaveAccessibleName('Help')
    await expect(menu().parentElement).not.toHaveAttribute('trigger')
    await expect(choice('Call us')).not.toHaveAttribute('href')
    await userEvent.keyboard('{Escape}')
    await visible()
    const anchor = { current: null }
    await expect(getDropdownIssues({ open: false, onOpenChange: fn(), anchor })).toEqual([])
    await expect(getDropdownIssues({ trigger: 'x' })).toHaveLength(3)
    await expect(getDropdownIssues({ open: true, anchor })[0]).toContain('needs onOpenChange')
    await expect(getDropdownAnchorIssues({ hasAttribute: () => true })).toEqual([])
    await expect(getDropdownAnchorIssues({ hasAttribute: () => false })[0]).toContain('aria-haspopup and aria-expanded')
    await expect(getDropdownSearchIssues({ label: 'Search' }, true)).toEqual([])
    await expect(getDropdownSearchIssues({}, false)).toHaveLength(2)
    await expect(getDropdownGroupIssues({ title: 'Support' }, true)).toEqual([])
    await expect(getDropdownGroupIssues({ actions: 'x' }, false)).toHaveLength(2)
    await expect(getDropdownItemIssues({ children: 'Settings', href: '/settings' }, true)).toEqual([])
    await expect(getDropdownItemIssues({ children: 'Dark mode', checked: false, onCheckedChange: fn() }, true)).toEqual([])
    await expect(getDropdownItemIssues({ children: 'Text' }, true)[0]).toContain('needs href or onClick')
    await expect(getDropdownItemIssues({ children: 'On', onCheckedChange: fn() }, true)[0]).toContain('needs checked')
    await expect(getDropdownItemIssues({ children: 'On', checked: true, href: '/', actionLabel: 'Go' }, true)).toHaveLength(3)
    await expect(getDropdownItemIssues({ leadingIcon: 'x', media: 'y', onSelect: fn(), size: 'large', onClick: fn() }, false)).toHaveLength(5)
  },
}
