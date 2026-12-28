import { StrictMode, useState } from 'react'
import type { ComponentType } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fireEvent, fn, screen, waitFor, within } from 'storybook/test'
import {
  Badge, Button, Checkbox, DatePicker, Drawer, DrawerBody, DrawerFooter, DrawerHeader, DrawerSection, Icon, LinkButton, TextInput,
} from '@joseebasanta/agentic-design-system'
import type { DrawerHeaderProps, DrawerProps } from '@joseebasanta/agentic-design-system'
import {
  getDrawerBodyIssues, getDrawerFooterIssues, getDrawerHeaderIssues, getDrawerIssues, getDrawerNameIssues,
} from './Drawer.contract'
import { DrawerDemo } from './Drawer.fixtures'
import { EditProfile, FilterResults, TransactionDetails } from './examples'
import type { Profile } from './examples'
import './Drawer.stories.css'

const meta = {
  title: 'Components/Drawer/Drawer',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-drawer',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'layout'],
  component: Drawer,
  // A dialog covers the window, so its preview gets a frame of its own.
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '640px' } } },
  args: { open: false, onOpenChange: fn() },
  argTypes: {
    open: { control: false },
    onOpenChange: { control: false },
    children: { control: false },
    'aria-label': { control: 'text' },
    ref: { control: false },
  },
} satisfies Meta<typeof Drawer>
export default meta
type Story = StoryObj<typeof meta>
type Context = StoryContext<DrawerProps>

const framed = { layout: 'padded', controls: { disable: true }, docs: { story: { inline: false, height: '640px' } } }
const gallery = { layout: 'padded', controls: { disable: true } }

const drawer = () => screen.getByRole<HTMLDialogElement>('dialog')
const inDrawer = () => within(drawer())
/** Wait until it is in place. */
const opened = () => waitFor(async () => {
  await expect(drawer()).toBeVisible()
  await expect(drawer().getAnimations({ subtree: true })).toHaveLength(0)
})
/** It stays a moment to slide away. */
const closed = () => waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

/** Open it, then close it with the button, Escape or a click outside. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: ({ open, onOpenChange, ...args }: DrawerProps) => (
    <DrawerDemo key={String(open)} {...args} initialOpen={open} onOpenChange={onOpenChange}>
      <DrawerHeader title="Service fee" description="Configure your pricing and terms" />
      <DrawerBody>
        <DrawerSection><TextInput label="Amount" placeholder="0.00" /></DrawerSection>
        <DrawerSection title="Payment methods">
          <Checkbox label="Bank transfer" description="1 to 3 business days" defaultChecked />
        </DrawerSection>
      </DrawerBody>
      <DrawerFooter>
        <Button appearance="neutral" visualStyle="stroke" onClick={() => {}}>Cancel</Button>
        <Button onClick={() => {}}>Continue</Button>
      </DrawerFooter>
    </DrawerDemo>
  ),
}

const repeat = fn()

/**
 * Details of something in a list, while the list stays behind. The most common use.
 * Copy `examples/TransactionDetails.tsx`: it is an example, not a package export.
 */
export const ShowDetails: Story = {
  name: 'Show the details of an item',
  parameters: framed,
  render: () => <TransactionDetails onRepeat={repeat} onShare={fn()} transaction={{
    amount: '-$45.00', account: 'Mercury Checking •• 1038', name: 'Matthew Johnson', reference: 'A-8486214',
    details: { 'Payment method': 'Money transfer', 'Transaction ID': 'APX1242352', 'Date & time': 'Sep 28, 2023 at 18:23', Fee: '$0.48', 'Bank description': 'APEXLLC_V84G2H16D' },
  }} />,
  play: async ({ canvas, userEvent, step }: Context) => {
    const button = canvas.getByRole('button', { name: 'View transaction' })
    await step('Focus starts on the drawer, so its title is read first', async () => {
      await userEvent.click(button)
      await opened()
      await expect(drawer()).toHaveAccessibleName('Transaction details')
      await expect(drawer()).toHaveFocus()
      await expect(inDrawer().getByRole('heading', { level: 2 })).toHaveTextContent('Transaction details')
      await expect(inDrawer().getByRole('group', { name: 'Amount & account' })).toHaveTextContent('-$45.00')
    })
    await step('Close it, and focus goes back', async () => {
      await userEvent.click(inDrawer().getByRole('button', { name: 'Close' }))
      await expect(button).toHaveFocus()
      await closed()
    })
  },
}

const save = fn()

function EditProfileDemo() {
  const [profile, setProfile] = useState<Profile>({ name: 'Sophia Williams', role: '', email: 'sophia@example.com' })
  return <EditProfile profile={profile} onSave={async (next) => {
    await save(next)
    if (next.name === 'Offline') throw new Error('No connection')
    setProfile(next)
  }} />
}

/**
 * A short form. It asks before people lose their changes.
 * Copy `examples/EditProfile.tsx`: it is an example, not a package export.
 */
export const EditSomething: Story = {
  name: 'Edit something',
  parameters: framed,
  render: () => <EditProfileDemo />,
  play: async ({ canvas, userEvent, step }: Context) => {
    save.mockClear()
    const button = canvas.getByRole('button', { name: 'Edit profile' })
    const name = () => inDrawer().getByRole('textbox', { name: /Full name/ })
    await step('autoFocus starts in the first field', async () => {
      await userEvent.click(button)
      await opened()
      await expect(name()).toHaveFocus()
      await expect(drawer()).toHaveAccessibleDescription('Your team can see this information.')
    })
    await step('Without changes, Escape closes it', async () => {
      await userEvent.keyboard('{Escape}')
      await closed()
    })
    await step('With changes, it stays and asks', async () => {
      await userEvent.click(button)
      await opened()
      await userEvent.clear(name())
      await userEvent.keyboard('{Escape}')
      await expect(inDrawer().getByText('You have changes that are not saved.')).toBeVisible()
      await expect(drawer().open).toBe(true)
    })
    await step('Say what is wrong, and save with Enter', async () => {
      await userEvent.click(inDrawer().getByRole('button', { name: 'Save changes' }))
      await expect(name()).toHaveAccessibleDescription(/Enter your name/)
      await expect(save).not.toHaveBeenCalled()
      await userEvent.type(name(), 'Offline{Enter}')
      await expect(await inDrawer().findByText(/Your changes are not saved/)).toBeVisible()
      await userEvent.clear(name())
      await userEvent.type(name(), 'Sophia Lee{Enter}')
      await expect(save).toHaveBeenLastCalledWith({ name: 'Sophia Lee', role: '', email: 'sophia@example.com' })
      await closed()
      await expect(button).toHaveFocus()
    })
  },
}

function FilterDemo() {
  const [value, setValue] = useState(['Template'])
  return <FilterResults value={value} onValueChange={setValue} results={24 / (value.length + 1)} groups={{
    Content: ['Archived', 'Official content', 'Template'], Owner: ['Me', 'My team'],
  }} />
}

/**
 * Filters that count at once. The footer says how many results there are.
 * Copy `examples/FilterResults.tsx`: it is an example, not a package export.
 */
export const FilterAList: Story = {
  name: 'Filter a list',
  parameters: framed,
  render: () => <FilterDemo />,
  play: async ({ canvas, userEvent }: Context) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Filter' }))
    await opened()
    await expect(inDrawer().getByText('1 on')).toBeInTheDocument()
    await userEvent.click(inDrawer().getByRole('checkbox', { name: 'My team' }))
    await expect(inDrawer().getByRole('button', { name: 'Show 8 results' })).toBeVisible()
    await userEvent.click(inDrawer().getByRole('button', { name: 'Clear all' }))
    await expect(inDrawer().queryByRole('checkbox', { checked: true })).toBeNull()
    await userEvent.click(inDrawer().getByRole('button', { name: 'Show 24 results' }))
    await closed()
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const icon = <Icon name="history-line" size={24} />
const two = <Badge color="red" visualStyle="filled" aria-label="2 new">2</Badge>
const link = <LinkButton appearance="neutral" underline="interaction" onClick={fn()}>Clear all</LinkButton>
const headers: DrawerHeaderProps[] = [
  { title: 'Insert title here' },
  { title: 'Insert title here', leadingIcon: icon },
  { title: 'Insert title here', description: 'Please insert drawer description here.' },
  { title: 'Insert title here', description: 'Please insert drawer description here.', leadingIcon: icon },
  { title: 'Transactions', leadingIcon: icon, badge: two, actions: link },
]
const buttons = (<>
  <Button appearance="neutral" visualStyle="stroke" onClick={fn()}>Cancel</Button>
  <Button onClick={fn()}>Continue</Button>
</>)

/** Many drawers cannot be open at once, so the matrices show the parts in the page. */
export const PartsMatrix: Story = {
  name: 'Figma Matrix · header and footer',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="drawer-story-stack">
    <div className="drawer-story-column">{headers.map((header, index) => <DrawerHeader key={index} {...header} />)}</div>
    <div className="drawer-story-column">
      <DrawerFooter>{buttons}</DrawerFooter>
      <DrawerFooter fullWidth={false}>{buttons}</DrawerFooter>
      <DrawerFooter leadingContent={<Checkbox label="Don't show again" />}>{buttons}</DrawerFooter>
      <DrawerFooter leadingContent={<LinkButton underline="always" appearance="neutral" onClick={fn()}>Link button</LinkButton>}>{buttons}</DrawerFooter>
      <DrawerFooter><Button onClick={fn()}>Continue</Button></DrawerFooter>
    </div>
  </div>,
  play: async ({ canvasElement }: Context) => {
    const heights = (selector: string) => [...canvasElement.querySelectorAll(selector)].map((element) => element.getBoundingClientRect().height)
    await expect(heights('.ads-drawer-header')).toEqual([64, 64, 88, 88, 64])
    await expect(heights('.ads-drawer-footer')).toEqual([80, 80, 80, 80, 80])
    // Stretch: both buttons are as wide.
    const widths = [...canvasElement.querySelectorAll('.ads-drawer-footer:first-child .ads-button')].map((button) => button.getBoundingClientRect().width)
    await expect(widths).toEqual([172, 172])
  },
}

export const ThemeSurfaces: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="drawer-story-themes">{(['light', 'dark'] as const).flatMap((mode) => (['gray', 'slate'] as const).map((neutral) =>
    <div key={mode + neutral} data-color-scope="" data-color-mode={mode} data-color-brand="blue" data-color-neutral={neutral} className="drawer-story-theme">
      <DrawerHeader title="Profile" description="Your team can see this." leadingIcon={icon} badge={two} />
      <DrawerBody><DrawerSection title="Contact">sophia@example.com</DrawerSection></DrawerBody>
      <DrawerFooter>{buttons}</DrawerFooter>
    </div>))}</div>,
}

export const PanelInPlace: Story = {
  name: 'Figma Matrix · panel',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="drawer-story-page"><Drawer open onOpenChange={fn()}>
    <DrawerHeader {...headers[3]} />
    <DrawerBody><DrawerSection title="Amount & account">-$45.00</DrawerSection><DrawerSection title="To">Matthew Johnson</DrawerSection></DrawerBody>
    <DrawerFooter>{buttons}</DrawerFooter>
  </Drawer></div>,
  play: async () => {
    await opened()
    const [box, header, footer] = [drawer(), drawer().querySelector('.ads-drawer-header')!, drawer().querySelector('.ads-drawer-footer')!].map((element) => element.getBoundingClientRect())
    // Figma: 400 px wide, 8 px from the edges, a header of 88 and a footer of 80.
    await expect(box.width).toBe(Math.min(400, window.innerWidth - 16))
    await expect([box.top, document.documentElement.clientWidth - box.right, window.innerHeight - box.bottom]).toEqual([8, 8, 8])
    if (window.innerWidth >= 416) await expect([header.height, footer.height]).toEqual([88, 80])
    await expect(getComputedStyle(drawer().querySelector('.ads-drawer-header')!).borderBlockEndColor).toBe('rgba(0, 0, 0, 0)')
  },
}

const change = fn()

export const Closing: Story = {
  name: 'Close, refuse to close, and open again',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: function Render() {
    const [open, setOpen] = useState(false)
    const [locked, setLocked] = useState(false)
    const [item, setItem] = useState<string | null>(null)
    return <StrictMode>
      <Button onClick={() => { setItem('Card 1234'); setLocked(false); setOpen(true) }}>Open</Button>
      <Drawer open={open} onOpenChange={(next) => { change(next); if (!locked) { setOpen(next); setItem(null) } }}>
        <DrawerHeader title={item ?? 'Empty'} />
        <DrawerBody><DrawerSection><Checkbox label="Stay open" checked={locked} onChange={(event) => setLocked(event.target.checked)} /></DrawerSection></DrawerBody>
      </Drawer>
    </StrictMode>
  },
  play: async ({ canvas, userEvent, step }: Context) => {
    change.mockClear()
    const button = canvas.getByRole('button', { name: 'Open' })
    const dialog = document.querySelector('dialog')!
    const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time))
    await step('Closed, it has no content', async () => { await expect(dialog).toBeEmptyDOMElement() })
    await step('The content stays while it slides away', async () => {
      await userEvent.click(button)
      await opened()
      await expect(change).not.toHaveBeenCalled()
      await fireEvent.mouseDown(dialog)
      await fireEvent.click(dialog)
      await expect(change).toHaveBeenCalledWith(false)
      await expect(dialog.open).toBe(false)
      if (dialog.childElementCount) await expect(dialog.querySelector('h2')).toHaveTextContent('Card 1234')
      await waitFor(() => expect(dialog).toBeEmptyDOMElement())
    })
    await step('A press that starts inside and ends outside does not count', async () => {
      await userEvent.click(button)
      await opened()
      await fireEvent.mouseDown(screen.getByRole('heading', { name: 'Card 1234' }))
      await fireEvent.click(dialog)
      await expect(dialog.open).toBe(true)
    })
    await step('The product can refuse, even when the browser closes it', async () => {
      await userEvent.click(screen.getByRole('checkbox', { name: 'Stay open' }))
      await userEvent.keyboard('{Escape}')
      dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
      await expect(dialog.open).toBe(true)
      dialog.close()
      await waitFor(() => expect(dialog.open).toBe(true))
      await expect(screen.getByRole('checkbox', { name: 'Stay open' })).toBeChecked()
      await userEvent.click(screen.getByRole('checkbox', { name: 'Stay open' }))
      await userEvent.click(screen.getByRole('button', { name: 'Close' }))
      await expect(dialog.open).toBe(false)
    })
    await step('Opening it again right after closing keeps it open', async () => {
      button.click()
      await wait(400)
      dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
      await Promise.resolve()
      await expect(dialog.open).toBe(false)
      button.click()
      await wait(400)
      await expect(dialog.open).toBe(true)
      await expect(screen.getByRole('heading', { name: 'Card 1234' })).toBeVisible()
    })
  },
}

export const LongContent: Story = {
  name: 'Scroll long content, with a date picker inside',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: function Render() {
    const [open, setOpen] = useState(true)
    const [picking, setPicking] = useState(false)
    return <div className="drawer-story-page"><Drawer open={open} onOpenChange={setOpen}>
      <DrawerHeader title="A very long title that needs more than one line in a drawer" badge={two} actions={link}>
        <TextInput label="Search" type="search" />
      </DrawerHeader>
      <DrawerBody>
        {['Terms', 'Privacy', 'Contact'].map((name) => <DrawerSection key={name} title={name}>
          <p style={{ margin: 0 }}>{'People can read all of this with the keyboard. '.repeat(20)}</p>
        </DrawerSection>)}
      </DrawerBody>
      <DrawerFooter leadingContent={<LinkButton underline="always" appearance="neutral" onClick={() => setPicking(true)}>Pick a day</LinkButton>}>{buttons}</DrawerFooter>
      <DatePicker open={picking} onOpenChange={setPicking} value="2024-01-11" onValueChange={fn()} today="2024-01-19" />
    </Drawer></div>
  },
  play: async ({ userEvent, step }: Context) => {
    await opened()
    const body = () => screen.getByRole('region')
    const line = () => getComputedStyle(drawer().querySelector('.ads-drawer-header')!).borderBlockEndColor
    if (window.innerHeight > 400) await step('The body scrolls with the keyboard, and the header gets its line', async () => {
      await waitFor(() => expect(body()).toHaveAttribute('tabindex', '0'))
      await expect(line()).toBe('rgba(0, 0, 0, 0)')
      body().scrollTop = 60
      await waitFor(() => expect(line()).not.toBe('rgba(0, 0, 0, 0)'))
      body().scrollTop = 0
      await waitFor(() => expect(line()).toBe('rgba(0, 0, 0, 0)'))
      await expect(drawer().scrollWidth).toBeLessThanOrEqual(drawer().clientWidth)
    })
    await step('Escape closes only the date picker', async () => {
      await userEvent.click(screen.getByRole('button', { name: 'Pick a day' }))
      await waitFor(() => expect(screen.getByRole('dialog', { name: 'Choose a date' })).toBeVisible())
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Choose a date' })).toBeNull())
      await expect(drawer().open).toBe(true)
    })
  },
}

export const Contract: Story = {
  name: 'Mistakes in untyped code',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => {
    const Untyped = Drawer as unknown as ComponentType<Record<string, unknown>>
    return <Untyped open side="left" aria-label="Help"><DrawerBody><DrawerSection>Call us</DrawerSection></DrawerBody></Untyped>
  },
  play: async ({ userEvent }: Context) => {
    await opened()
    await expect(drawer()).toHaveAccessibleName('Help')
    await expect(drawer()).not.toHaveAttribute('side')
    await userEvent.keyboard('{Escape}')
    await expect(drawer().open).toBe(true)
    await expect(getDrawerIssues({ open: false, onOpenChange: fn() })).toEqual([])
    await expect(getDrawerIssues({})[0]).toContain('needs open and onOpenChange')
    await expect(getDrawerIssues({ open: true })[0]).toContain('needs onOpenChange')
    await expect(getDrawerIssues({ open: true, onOpenChange: fn(), side: 'left' })[0]).toContain('side is ignored')
    await expect(getDrawerNameIssues(true)).toEqual([])
    await expect(getDrawerNameIssues(false)[0]).toContain('needs a name')
    await expect(getDrawerHeaderIssues({ title: 'Profile' }, true)).toEqual([])
    await expect(getDrawerHeaderIssues({ onDismiss: fn() }, false)).toHaveLength(3)
    await expect(getDrawerFooterIssues({ children: 'x', leadingContent: 'y' }, true)).toEqual([])
    await expect(getDrawerFooterIssues({ leadingContent: 'y', fullWidth: true }, false)).toHaveLength(3)
    await expect(getDrawerBodyIssues(false)).toHaveLength(1)
    await expect(getDrawerBodyIssues(true)).toEqual([])
  },
}
