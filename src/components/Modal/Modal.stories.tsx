import { StrictMode, useState } from 'react'
import type { ComponentType } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fireEvent, fn, screen, waitFor, within } from 'storybook/test'
import {
  Button, Checkbox, DatePicker, Icon, LinkButton, Modal, ModalBody, ModalFooter, ModalHeader, StatusModal, TextInput,
} from '@joseebasanta/agentic-design-system'
import type { ModalHeaderProps, ModalProps } from '@joseebasanta/agentic-design-system'
import {
  getModalBodyIssues, getModalContentIssues, getModalFooterIssues, getModalHeaderIssues, getModalIssues, modalStatuses,
} from './Modal.contract'
import { ModalDemo } from './Modal.fixtures'
import { DeleteProject, NotificationSettings, VerifyEmail } from './examples'
import './Modal.stories.css'

const meta = {
  title: 'Components/Modal/Modal',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-modal',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'layout'],
  component: Modal,
  // A dialog covers the window, so its preview gets a frame of its own.
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '520px' } } },
  args: { open: false, onOpenChange: fn() },
  argTypes: {
    open: { control: false },
    onOpenChange: { control: false },
    children: { control: false },
    'aria-label': { control: 'text' },
    ref: { control: false },
  },
} satisfies Meta<typeof Modal>
export default meta
type Story = StoryObj<typeof meta>
type Context = StoryContext<ModalProps>

const framed = { layout: 'padded', controls: { disable: true }, docs: { story: { inline: false, height: '520px' } } }
const gallery = { layout: 'padded', controls: { disable: true } }

const modal = (role = 'dialog') => screen.getByRole<HTMLDialogElement>(role)
const inModal = (role?: string) => within(modal(role))
/** Wait until it is in place. */
const opened = (role?: string) => waitFor(async () => {
  await expect(modal(role)).toBeVisible()
  await expect(modal(role).getAnimations({ subtree: true })).toHaveLength(0)
})
/** It stays a moment to fade away. */
const closed = (role = 'dialog') => waitFor(() => expect(screen.queryByRole(role)).toBeNull())

/** Open it, then close it with the button, Escape or a click outside. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: ({ open, onOpenChange, ...args }: ModalProps) => (
    <ModalDemo key={String(open)} {...args} initialOpen={open} onOpenChange={onOpenChange}>
      <ModalHeader title="Rename project" description="Everyone in your team sees the new name." leadingIcon={<Icon name="edit-2-line" />} />
      <ModalBody><TextInput label="Name" defaultValue="Atlas" /></ModalBody>
      <ModalFooter>
        <Button size="small" appearance="neutral" visualStyle="stroke" onClick={() => {}}>Cancel</Button>
        <Button size="small" onClick={() => {}}>Save name</Button>
      </ModalFooter>
    </ModalDemo>
  ),
}

const send = fn()

/**
 * Ask for one thing without leaving the page. The field has the focus, and Enter sends it.
 * Copy `examples/VerifyEmail.tsx`: it is an example, not a package export.
 */
export const AskForOneThing: Story = {
  name: 'Ask for one thing',
  parameters: framed,
  render: () => <VerifyEmail onSend={async (email) => {
    await send(email)
    if (email.startsWith('offline')) throw new Error('No connection')
  }} />,
  play: async ({ canvas, userEvent, step }: Context) => {
    send.mockClear()
    const button = canvas.getByRole('button', { name: 'Verify email' })
    const field = () => inModal().getByRole('textbox', { name: /Email/ })
    await step('autoFocus starts in the field', async () => {
      await userEvent.click(button)
      await opened()
      await expect(modal()).toHaveAccessibleName('Verify your email')
      await expect(modal()).toHaveAccessibleDescription('We send you a code that works for 10 minutes.')
      await expect(field()).toHaveFocus()
    })
    await step('A mistake and a failure stay in the modal', async () => {
      await userEvent.type(field(), 'sophia{Enter}')
      await expect(field()).toHaveAccessibleDescription(/name@example.com/)
      await expect(send).not.toHaveBeenCalled()
      await userEvent.clear(field())
      await userEvent.type(field(), 'offline@example.com{Enter}')
      await waitFor(() => expect(field()).toHaveAccessibleDescription(/could not send/))
    })
    await step('Send it, and focus goes back', async () => {
      await userEvent.clear(field())
      await userEvent.type(field(), 'sophia@example.com')
      await userEvent.click(inModal().getByRole('button', { name: 'Send code' }))
      await expect(send).toHaveBeenLastCalledWith('sophia@example.com')
      await closed()
      await expect(button).toHaveFocus()
    })
  },
}

const topics = [
  { id: 'comments', label: 'Comments', description: 'When someone answers you.' },
  { id: 'mentions', label: 'Mentions', description: 'When someone writes your name.' },
  { id: 'news', label: 'Product news', description: 'Once a month at most.' },
]
const change = fn()

function SettingsDemo() {
  const [value, setValue] = useState(['comments', 'mentions'])
  return <NotificationSettings topics={topics} value={value} onValueChange={(next) => { change(next); setValue(next) }} />
}

/**
 * Change a few settings and save them together. Closing it another way changes nothing.
 * Copy `examples/NotificationSettings.tsx`: it is an example, not a package export.
 */
export const ChangeSettings: Story = {
  name: 'Change a few settings',
  parameters: framed,
  render: () => <SettingsDemo />,
  play: async ({ canvas, userEvent, step }: Context) => {
    change.mockClear()
    const button = canvas.getByRole('button', { name: 'Email settings' })
    await step('Focus starts on the modal, so its title is read first', async () => {
      await userEvent.click(button)
      await opened()
      await expect(modal()).toHaveFocus()
      await expect(inModal().getByRole('heading', { level: 2 })).toHaveTextContent('Email settings')
    })
    await step('Close without saving', async () => {
      await userEvent.click(inModal().getByRole('button', { name: 'Turn all off' }))
      await expect(inModal().queryByRole('checkbox', { checked: true })).toBeNull()
      await userEvent.click(inModal().getByRole('button', { name: 'Close' }))
      await closed()
      await expect(change).not.toHaveBeenCalled()
    })
    await step('Save', async () => {
      await userEvent.click(button)
      await opened()
      await expect(inModal().getAllByRole('checkbox', { checked: true })).toHaveLength(2)
      await userEvent.click(inModal().getByRole('checkbox', { name: /Product news/ }))
      await userEvent.click(inModal().getByRole('button', { name: 'Save changes' }))
      await expect(change).toHaveBeenLastCalledWith(['comments', 'mentions', 'news'])
      await closed()
    })
  },
}

const remove = fn()

function DeleteDemo() {
  const [tries, setTries] = useState(0)
  return <DeleteProject project="Atlas" files={24} onDelete={async () => {
    await remove()
    setTries(tries + 1)
    if (tries === 0 && remove.getMockName() === 'offline') throw new Error('No connection')
  }} />
}

/**
 * Ask before something that cannot be undone, with `StatusModal`. Focus starts on Cancel.
 * Copy `examples/DeleteProject.tsx`: it is an example, not a package export.
 */
export const ConfirmDeletion: Story = {
  name: 'Confirm something that cannot be undone',
  parameters: framed,
  render: () => <DeleteDemo />,
  play: async ({ canvas, userEvent, step }: Context) => {
    remove.mockClear()
    remove.mockName('offline')
    const button = canvas.getByRole('button', { name: 'Delete project' })
    const role = 'alertdialog'
    await step('It is an alert, and Enter deletes nothing', async () => {
      await userEvent.click(button)
      await opened(role)
      await expect(modal(role)).toHaveAccessibleName('Delete Atlas?')
      await expect(modal(role)).toHaveAccessibleDescription(/You can't undo this/)
      await expect(inModal(role).getByRole('button', { name: 'Cancel' })).toHaveFocus()
      await userEvent.keyboard('{Enter}')
      await closed(role)
      await expect(remove).not.toHaveBeenCalled()
      await expect(button).toHaveFocus()
    })
    await step('It says when it did not work', async () => {
      await userEvent.click(button)
      await opened(role)
      await userEvent.click(inModal(role).getByRole('button', { name: 'Delete project' }))
      await expect(await inModal(role).findByRole('alert')).toHaveTextContent('Nothing is deleted yet')
      await userEvent.click(inModal(role).getByRole('button', { name: 'Try again' }))
      await closed(role)
      await expect(remove).toHaveBeenCalledTimes(2)
    })
    remove.mockName('')
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const icon = <Icon name="settings-2-line" />
const description = 'Please insert modal description here.'
const title = 'Insert modal title here'
const headers: ModalHeaderProps[] = [{ title }, { title, leadingIcon: icon }, ...modalStatuses.map((status) => ({ title, status }))]
const buttons = (<>
  <Button size="small" appearance="neutral" visualStyle="stroke" onClick={fn()}>Cancel</Button>
  <Button size="small" onClick={fn()}>Continue</Button>
</>)

/** Many modals cannot be open at once, so the matrices show the parts in the page. */
export const PartsMatrix: Story = {
  name: 'Figma Matrix · header and footer',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="modal-story-stack">
    <div className="modal-story-column">{headers.map((header, index) => <ModalHeader key={index} {...header} description={description} />)}</div>
    <div className="modal-story-column">{headers.map((header, index) => <ModalHeader key={index} {...header} />)}</div>
    <div className="modal-story-column">
      <ModalFooter fullWidth={false}>{buttons}</ModalFooter>
      <ModalFooter leadingContent={<Checkbox label="Don't show it again" />}>{buttons}</ModalFooter>
      <ModalFooter leadingContent={<><Icon name="information-fill" size={20} />Read before proceeding.</>}>{buttons}</ModalFooter>
      <ModalFooter leadingContent={<LinkButton underline="always" appearance="neutral" onClick={fn()}>Link button</LinkButton>}>{buttons}</ModalFooter>
      <ModalFooter>{buttons}</ModalFooter>
      <ModalFooter fullWidth={false}><Button size="small" onClick={fn()}>Continue</Button></ModalFooter>
    </div>
  </div>,
  play: async ({ canvasElement }: Context) => {
    const heights = (selector: string) => [...canvasElement.querySelectorAll(selector)].map((element) => element.getBoundingClientRect().height)
    await expect(heights('.ads-modal-header')).toEqual([72, 72, 72, 72, 72, 72, 52, 56, 56, 56, 56, 56])
    await expect(heights('.ads-modal-footer')).toEqual([68, 68, 68, 68, 68, 68])
    // Stretch: both buttons are as wide.
    const widths = [...canvasElement.querySelectorAll('.ads-modal-footer--full-width .ads-button')].map((button) => button.getBoundingClientRect().width)
    await expect(widths).toEqual([194, 194])
    const [box, close, icons] = ['.ads-modal-header', '.ads-modal-header__close', '.ads-modal-header__icon .ads-icon']
      .map((selector) => canvasElement.querySelector(selector)!.getBoundingClientRect())
    await expect([close.left - box.left, close.top - box.top, icons.width]).toEqual([400, 16, 20])
  },
}

export const ThemeSurfaces: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="modal-story-themes">{(['light', 'dark'] as const).flatMap((mode) => (['gray', 'slate'] as const).map((neutral) =>
    <div key={mode + neutral} data-color-scope="" data-color-mode={mode} data-color-brand="blue" data-color-neutral={neutral} className="modal-story-theme">
      <ModalHeader title="Settings" description="Your team can see this." leadingIcon={icon} />
      {modalStatuses.map((status) => <ModalHeader key={status} title="Payment" description="About your last payment." status={status} />)}
      <ModalFooter>{buttons}</ModalFooter>
    </div>))}</div>,
}

export const PanelInPlace: Story = {
  name: 'Figma Matrix · panel',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="modal-story-page"><Modal open onOpenChange={fn()}>
    <ModalHeader title="Email verification" description="Enter your email to get a verification code." leadingIcon={icon} />
    <ModalBody><TextInput label="Email address" placeholder="hello@example.com" /></ModalBody>
    <ModalFooter>{buttons}</ModalFooter>
  </Modal></div>,
  play: async () => {
    await opened()
    const box = modal().getBoundingClientRect()
    // Figma: 440 by 244 px, in the middle of the window.
    await expect(box.width).toBe(Math.min(440, document.documentElement.clientWidth - 32))
    if (window.innerWidth >= 472) await expect(box.height).toBe(244)
    await expect(Math.abs(box.top + box.height / 2 - window.innerHeight / 2)).toBeLessThanOrEqual(1)
    await expect(Math.abs(box.left + box.width / 2 - document.documentElement.clientWidth / 2)).toBeLessThanOrEqual(1)
    await expect(getComputedStyle(modal(), '::backdrop').backdropFilter).toBe('blur(5px)')
  },
}

const ask = fn()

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
      <Modal open={open} onOpenChange={(next) => { ask(next); if (!locked) { setOpen(next); setItem(null) } }}>
        <ModalHeader title={item ?? 'Empty'} />
        <ModalBody><Checkbox label="Stay open" checked={locked} onChange={(event) => setLocked(event.target.checked)} /></ModalBody>
      </Modal>
    </StrictMode>
  },
  play: async ({ canvas, userEvent, step }: Context) => {
    ask.mockClear()
    const button = canvas.getByRole('button', { name: 'Open' })
    const dialog = document.querySelector('dialog')!
    const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time))
    await step('Closed, it has no content', async () => { await expect(dialog).toBeEmptyDOMElement() })
    await step('The content stays while it fades away', async () => {
      await userEvent.click(button)
      await opened()
      await expect(ask).not.toHaveBeenCalled()
      await fireEvent.mouseDown(dialog)
      await fireEvent.click(dialog)
      await expect(ask).toHaveBeenCalledWith(false)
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
      await wait(300)
      dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
      await Promise.resolve()
      await expect(dialog.open).toBe(false)
      button.click()
      await wait(300)
      await expect(dialog.open).toBe(true)
      await expect(screen.getByRole('heading', { name: 'Card 1234' })).toBeVisible()
    })
  },
}

export const LongContent: Story = {
  name: 'Scroll long content, with other dialogs on top',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: function Render() {
    const [open, setOpen] = useState(true)
    const [picking, setPicking] = useState(false)
    const [leaving, setLeaving] = useState(false)
    return <div className="modal-story-page"><Modal open={open} onOpenChange={(next) => (next ? setOpen(true) : setLeaving(true))} style={{ inlineSize: 480 }}>
      <ModalHeader title="A very long title that needs more than one line, even in a modal that is wider" description={description} leadingIcon={icon} />
      <ModalBody>
        {[1, 2, 3].map((part) => <p key={part}>{'People can read all of this with the keyboard. '.repeat(30)}</p>)}
      </ModalBody>
      <ModalFooter leadingContent={<LinkButton underline="always" appearance="neutral" onClick={() => setPicking(true)}>Pick a day</LinkButton>}>{buttons}</ModalFooter>
      <DatePicker open={picking} onOpenChange={setPicking} value="2024-01-11" onValueChange={fn()} today="2024-01-19" />
      <StatusModal open={leaving} onOpenChange={setLeaving} status="warning" title="Leave without saving?" description="Your changes are lost.">
        <ModalFooter><Button size="small" appearance="neutral" visualStyle="stroke" onClick={() => setLeaving(false)}>Keep editing</Button>
          <Button size="small" onClick={() => { setLeaving(false); setOpen(false) }}>Leave</Button></ModalFooter>
      </StatusModal>
    </Modal></div>
  },
  play: async ({ userEvent, step }: Context) => {
    await opened()
    const body = () => screen.getByRole('region')
    await expect(modal().getBoundingClientRect().width).toBe(Math.min(480, document.documentElement.clientWidth - 32))
    await expect(modal().getBoundingClientRect().height).toBeLessThanOrEqual(window.innerHeight - 32)
    if (window.innerHeight > 400) await step('The body scrolls with the keyboard, and the buttons stay', async () => {
      await waitFor(() => expect(body()).toHaveAttribute('tabindex', '0'))
      await expect(body()).toHaveAccessibleName(/A very long title/)
      await expect(modal().scrollWidth).toBeLessThanOrEqual(modal().clientWidth)
      await expect(modal().querySelector('.ads-modal-footer')!.getBoundingClientRect().bottom).toBeLessThanOrEqual(modal().getBoundingClientRect().bottom)
    })
    await step('Escape closes only the date picker', async () => {
      const root = modal()
      await userEvent.click(screen.getByRole('button', { name: 'Pick a day' }))
      await waitFor(() => expect(screen.getByRole('dialog', { name: 'Choose a date' })).toBeVisible())
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Choose a date' })).toBeNull())
      await expect(root.open).toBe(true)
      await expect(screen.queryByRole('alertdialog')).toBeNull()
    })
    await step('A question on top of it, answered with Escape', async () => {
      await userEvent.keyboard('{Escape}')
      await opened('alertdialog')
      await userEvent.keyboard('{Escape}')
      await closed('alertdialog')
      await expect(modal().open).toBe(true)
    })
  },
}

export const Contract: Story = {
  name: 'Mistakes in untyped code',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => {
    const Untyped = Modal as unknown as ComponentType<Record<string, unknown>>
    return <Untyped open size="large" aria-label="Help"><ModalBody>Call us</ModalBody></Untyped>
  },
  play: async ({ userEvent }: Context) => {
    await opened()
    await expect(modal()).toHaveAccessibleName('Help')
    await expect(modal()).not.toHaveAttribute('size')
    await userEvent.keyboard('{Escape}')
    await expect(modal().open).toBe(true)
    await expect(getModalIssues({ open: false, onOpenChange: fn() })).toEqual([])
    await expect(getModalIssues({})[0]).toContain('needs open and onOpenChange')
    await expect(getModalIssues({ open: true })[0]).toContain('needs onOpenChange')
    await expect(getModalIssues({ open: true, onOpenChange: fn(), size: 'large' })[0]).toContain('size is ignored')
    await expect(getModalContentIssues({ named: true, hasAction: true })).toEqual([])
    await expect(getModalContentIssues({ named: false, hasAction: false })).toHaveLength(2)
    await expect(getModalHeaderIssues({ title: 'Profile', status: 'error' }, true)).toEqual([])
    await expect(getModalHeaderIssues({ title: 'Profile', status: 'error', leadingIcon: 'x' }, true)[0]).toContain('leadingIcon is ignored')
    await expect(getModalHeaderIssues({ status: 'feature', onDismiss: fn() }, false)).toHaveLength(4)
    await expect(getModalFooterIssues({ children: 'x', leadingContent: 'y' }, true)).toEqual([])
    await expect(getModalFooterIssues({ leadingContent: 'y', fullWidth: true }, false)).toHaveLength(3)
    await expect(getModalBodyIssues(false)).toHaveLength(1)
    await expect(getModalBodyIssues(true)).toEqual([])
  },
}
