import { StrictMode, useState } from 'react'
import type { ComponentType } from 'react'
import type { Meta, StoryContext, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor, within } from 'storybook/test'
import { FileFormatIcon, FileUpload, FileUploadCard, ImageUpload } from '@joseebasanta/agentic-design-system'
import type { FileFormatIconColor, FileUploadProps } from '@joseebasanta/agentic-design-system'
import { argTableFromDefaults } from '../../storybook/argTable'
import { fileFormatIconColors, getFileFormatIconIssues, getFileUploadCardIssues, getFileUploadIssues, getImageUploadIssues } from './FileUpload.contract'
import { fileUploadDefaults } from './FileUpload.defaults'
import { ImportContacts, ProfilePhoto, UploadFiles } from './examples'
import './FileUpload.stories.css'

const defaultTables = argTableFromDefaults(fileUploadDefaults)

const meta = {
  title: 'Components/FileUpload/FileUpload',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-fileupload',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'forms'],
  component: FileUpload,
  parameters: { layout: 'padded' },
  args: {
    label: 'Choose a file or drag & drop it here.',
    description: 'JPEG, PNG, PDF, and MP4 formats, up to 50 MB.',
    accept: '.pdf, .mp4, image/jpeg, image/png',
    maxSize: 50 * 1024 * 1024,
    onFilesAdd: fn(),
    onFilesReject: fn(),
  },
  argTypes: {
    label: { control: 'text' }, description: { control: 'text' }, accept: { control: 'text' }, maxSize: { control: 'number' },
    error: { control: 'text' }, browseLabel: { control: 'text' },
    multiple: { control: 'boolean', table: defaultTables.multiple },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    icon: { control: false }, onFilesAdd: { control: false }, onFilesReject: { control: false }, ref: { control: false },
  },
  decorators: [(Story, { parameters }) => parameters.wide ? <Story /> : <div className="file-upload-story"><Story /></div>],
} satisfies Meta<typeof FileUpload>
export default meta
type Story = StoryObj<typeof meta>
type Context = StoryContext<FileUploadProps>

const example = { controls: { disable: true } }
const gallery = { wide: true, controls: { disable: true } }

const makeFile = (name: string, type: string, size = 1024) => new File([new Uint8Array(size)], name, { type })
const input = (canvasElement: HTMLElement) => canvasElement.querySelector<HTMLInputElement>('input[type=file]')!

function transfer(files: File[]) {
  const data = new DataTransfer()
  for (const file of files) data.items.add(file)
  return data
}

/** A real drag event. False when the page handled it. */
const drag = (type: 'dragover' | 'dragleave' | 'drop', area: Element, dataTransfer = new DataTransfer()) => (
  area.dispatchEvent(new DragEvent(type, { dataTransfer, bubbles: true, cancelable: true }))
)

/** As the window of the browser does it, with "All files" switched on. */
function pick(field: HTMLInputElement, files: File[]) {
  field.files = transfer(files).files
  field.dispatchEvent(new Event('change', { bubbles: true }))
}

/** Click anywhere in the area, or drop a file on it. The text above the button says the limits. */
export const Playground: Story = { tags: ['!manifest'] }

/** Stands in for a server: "slow" files stay at half, and "bad" ones fail the first time. */
function fakeServer() {
  const tried = new Set<string>()
  return (file: File, { signal, onProgress }: { signal: AbortSignal; onProgress: (sent: number) => void }) => new Promise<void>((resolve, reject) => {
    signal.addEventListener('abort', () => reject(new Error('stopped')))
    onProgress(file.size / 2)
    if (file.name.includes('slow')) return
    const fail = file.name.includes('bad') && !tried.has(file.name)
    tried.add(file.name)
    setTimeout(() => { if (fail) reject(new Error('no connection')); else resolve() }, 300)
  })
}

function FilesDemo() {
  const [upload] = useState(fakeServer)
  return <UploadFiles upload={upload} />
}

/**
 * Several files, each with its own progress. The most common use.
 * Copy `examples/UploadFiles.tsx`: it is an example, not a package export.
 */
export const SeveralFiles: Story = {
  name: 'Upload several files',
  parameters: example,
  render: () => <FilesDemo />,
  play: async ({ canvas, canvasElement, userEvent, step }: Context) => {
    const field = canvas.getByLabelText<HTMLInputElement>(/^Choose files/)
    await step('The field has a name and says the limits', async () => {
      await expect(field).toHaveAccessibleName('Choose files or drag & drop them here. Browse files')
      await expect(field).toHaveAccessibleDescription('JPEG, PNG or PDF, up to 50 MB each.')
    })
    await step('Good files start, and the others are named', async () => {
      pick(field, [makeFile('slow-video.png', 'image/png', 122880), makeFile('bad-line.pdf', 'application/pdf'), makeFile('notes.txt', 'text/plain')])
      await waitFor(() => expect(canvas.getByRole('alert')).toHaveTextContent('Not added: notes.txt.'))
      await expect(field).toBeInvalid()
      const cards = canvas.getAllByRole('listitem')
      await expect(cards).toHaveLength(2)
      await expect(canvas.getByRole('progressbar', { name: 'slow-video.png' })).toHaveAttribute('aria-valuenow', '50')
      await expect(cards[0]).toHaveTextContent('60 KB of 120 KB')
    })
    await step('Try again after a failure', async () => {
      const retry = await canvas.findByRole('button', { name: 'Try again: bad-line.pdf' })
      retry.focus()
      await userEvent.keyboard('{Enter}')
      await expect(canvas.getByRole('button', { name: 'Cancel upload of bad-line.pdf' })).toHaveFocus()
      await expect(await canvas.findByRole('button', { name: 'Remove bad-line.pdf' })).toHaveFocus()
      await expect(within(canvas.getAllByRole('listitem')[1]!).getByRole('status')).toHaveTextContent('bad-line.pdf: Completed')
    })
    await step('Cancel one, and focus goes to the area', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Cancel upload of slow-video.png' }))
      await expect(canvas.getAllByRole('listitem')).toHaveLength(1)
      await expect(field).toHaveFocus()
    })
    await step('A new file clears the message', async () => {
      drag('drop', canvasElement.querySelector('.ads-file-upload__area')!, transfer([makeFile('my-cv.pdf', 'application/pdf')]))
      await expect(await canvas.findByText('my-cv.pdf')).toBeVisible()
      await expect(canvas.getByRole('alert')).toBeEmptyDOMElement()
    })
  },
}

const preview = fn()

/**
 * One file of one format, in a form. The file takes the place of the area.
 * Copy `examples/ImportContacts.tsx`: it is an example, not a package export.
 */
export const OneFile: Story = {
  name: 'Import one file',
  parameters: example,
  render: () => <ImportContacts templateHref="/contacts-template.csv" onPreview={preview} />,
  play: async ({ canvas, canvasElement, userEvent }: Context) => {
    preview.mockClear()
    await userEvent.click(canvas.getByRole('button', { name: 'Preview' }))
    await waitFor(() => expect(canvas.getByRole('alert')).toHaveTextContent('Choose a CSV file first.'))
    await expect(input(canvasElement)).toHaveFocus()
    await expect(input(canvasElement)).toHaveAccessibleDescription(/Choose a CSV file first\.$/)
    // Some computers give a CSV file another type.
    const contacts = makeFile('Contacts.CSV', 'application/vnd.ms-excel', 3000)
    pick(input(canvasElement), [contacts])
    await expect(await canvas.findByText('3 KB')).toBeVisible()
    await expect(input(canvasElement)).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'Preview' }))
    await expect(preview).toHaveBeenCalledWith(contacts)
  },
}

const save = fn(async (_file?: File) => { await new Promise((resolve) => setTimeout(resolve, 100)) })
/** A real picture, so the preview can load. */
const makePhoto = async (name: string) => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 400
  const context = canvas.getContext('2d')!
  context.fillStyle = '#335cff'
  context.fillRect(0, 0, 400, 400)
  return new File([await new Promise<Blob>((resolve) => { canvas.toBlob((blob) => resolve(blob!)) })], name, { type: 'image/png' })
}

/**
 * One round image. People see the new photo while it is saved.
 * Copy `examples/ProfilePhoto.tsx`: it is an example, not a package export.
 */
export const Photo: Story = {
  name: 'Change a profile photo',
  parameters: example,
  render: () => <ProfilePhoto onSave={save} />,
  play: async ({ canvas, canvasElement, userEvent, step }: Context) => {
    save.mockClear()
    await step('A wrong format is explained', async () => {
      pick(input(canvasElement), [makeFile('photo.heic', 'image/heic')])
      await waitFor(() => expect(canvas.getByRole('alert')).toHaveTextContent('Choose a PNG or JPEG photo.'))
      await expect(save).not.toHaveBeenCalled()
    })
    await step('The new photo shows at once', async () => {
      pick(input(canvasElement), [await makePhoto('me.png')])
      await waitFor(() => expect(canvasElement.querySelector('img')).toHaveAttribute('src', expect.stringMatching(/^blob:/)))
      await expect(canvas.getByRole('alert')).toBeEmptyDOMElement()
      await waitFor(() => expect(canvas.getByRole('button', { name: 'Remove' })).toBeEnabled())
    })
    await step('A failure is explained, and the photo stays', async () => {
      save.mockRejectedValueOnce(new Error('no connection'))
      await userEvent.click(canvas.getByRole('button', { name: 'Remove' }))
      await waitFor(() => expect(canvas.getByRole('alert')).toHaveTextContent('The photo was not saved.'))
      await expect(canvasElement.querySelector('img')).not.toBeNull()
    })
    await step('Remove it. Focus stays in the group', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Remove' }))
      await waitFor(() => expect(canvas.getByRole('button', { name: 'Upload' })).toHaveFocus())
      await expect(within(canvas.getByRole('group', { name: 'Profile photo' })).queryByRole('button', { name: 'Remove' })).toBeNull()
    })
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const files = { label: 'Choose a file or drag & drop it here.', description: 'JPEG, PNG, PDF, and MP4 formats, up to 50 MB.', onFilesAdd: fn(), onFilesReject: fn() }
const Cards = () => <>
  <FileUploadCard status="uploading" progress={10} description="0 KB of 120 KB" onRemove={fn()}>my-cv.pdf</FileUploadCard>
  <FileUploadCard status="success" description="120 KB" onRemove={fn()}>my-cv.docx</FileUploadCard>
  <FileUploadCard status="error" description="0 KB of 120 KB" onRemove={fn()} onRetry={fn()}>my-cv.pdf</FileUploadCard>
</>
/** A yellow circle, so no test depends on the network. */
const picture = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><path fill="#ffecc0" d="M0 0h8v8H0z"/><circle cx="4" cy="4" r="2" fill="#693d11"/></svg>')}`
const image = { description: 'Min 400x400px, PNG or JPEG', onFileAdd: fn(), onFileReject: fn(), onRemove: fn() }

export const Matrix: Story = {
  name: 'Figma Matrix · area, cards, icons and image',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="file-upload-story-grid">
    <div className="file-upload-story-stack">
      <FileUpload {...files} />
      <FileUpload {...files} label="Dragging" className="dragging" />
      <FileUpload {...files} label="Import CSV File" icon={<FileFormatIcon format="csv" size={32} />} error="notes.txt is not a CSV file." />
      <FileUpload {...files} label="Not now" disabled />
    </div>
    <div className="file-upload-story-stack">
      <Cards />
      <FileUploadCard status="uploading" description="Size unknown">a-very-long-file-name-that-does-not-fit-on-one-line-of-the-card-final-version.xlsx</FileUploadCard>
      <FileUploadCard media={<img src={picture} alt="" />} onRemove={fn()}>photo</FileUploadCard>
      {([40, 32] as const).map((size) => <div key={size} className="file-upload-story-row" style={{ gap: 4 }}>
        {fileFormatIconColors.map((color: FileFormatIconColor) => <FileFormatIcon key={color} format="PDF" color={color} size={size} />)}
      </div>)}
      <div className="file-upload-story-row" style={{ gap: 4 }}>{['pdf', 'docx', 'xlsx', '.pptx', 'webp', 'mp4', 'mp3', 'zip', 'numbers'].map((format) => <FileFormatIcon key={format} format={format} />)}</div>
    </div>
    <div className="file-upload-story-stack">
      <ImageUpload {...image} label="Upload Image" />
      <ImageUpload {...image} label="Upload Image 2" src={picture} />
      <ImageUpload {...image} label="Company logo" fallback="company" />
      <ImageUpload {...image} label="Company logo 2" fallback="company" src={picture} error="The logo is too large. Choose one under 5 MB." />
      <ImageUpload {...image} description={undefined} label="Small 1" compact />
      <ImageUpload {...image} description={undefined} label="Small 2" compact src={picture} />
      <ImageUpload {...image} description={undefined} label="Small 3" compact fallback="company" />
      <ImageUpload {...image} description={undefined} label="Small 4" compact src={picture} loading />
    </div>
  </div>,
  play: async ({ canvas, canvasElement }: Context) => {
    const box = (selector: string) => [...canvasElement.querySelectorAll<HTMLElement>(selector)].map((element) => [element.offsetWidth, element.offsetHeight])
    await expect(box('.ads-file-upload__area')[0]).toEqual([400, 202])
    await expect(box('.ads-file-upload-card').slice(0, 3)).toEqual([[400, 94], [400, 72], [400, 100]])
    await expect(box('.ads-image-upload').map(([, height]) => height).slice(0, 3)).toEqual([92, 92, 92])
    await expect(box('.ads-image-upload--compact')[0]![1]).toBe(56)
    drag('dragover', canvasElement.querySelector('.dragging .ads-file-upload__area')!, transfer([makeFile('a.pdf', 'application/pdf')]))
    // Purely a picture: the name next to it says the format.
    await expect(canvas.queryByRole('img')).toBeNull()
  },
}

export const Themes: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="file-upload-story-themes">{(['light', 'dark'] as const).flatMap((mode) => (['gray', 'slate'] as const).map((neutral) =>
    <div key={mode + neutral} data-color-scope="" data-color-mode={mode} data-color-brand="blue" data-color-neutral={neutral} className="file-upload-story-theme">
      <FileUpload {...files} error="notes.txt is not a PDF." />
      <Cards />
      <ImageUpload {...image} label={`${mode} ${neutral}`} src={picture} />
    </div>))}</div>,
}

const added = fn()
const rejected = fn()

export const DropFiles: Story = {
  name: 'Drop files, check the limits, choose one again',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <StrictMode>
    <FileUpload label="One" accept=".pdf, image/*" maxSize={2000} onFilesAdd={added} onFilesReject={rejected} />
    <FileUpload label="Off" disabled onFilesAdd={added} onFilesReject={rejected} />
  </StrictMode>,
  play: async ({ canvasElement, step }: Context) => {
    added.mockClear()
    rejected.mockClear()
    const [area, off] = canvasElement.querySelectorAll<HTMLElement>('.ads-file-upload__area')
    const pdf = makeFile('A.PDF', '')
    const png = makeFile('b.png', 'image/png')
    const big = makeFile('c.png', 'image/png', 2001)
    const text = makeFile('d.txt', 'text/plain')
    await step('Only files light up the area', async () => {
      const words = new DataTransfer()
      words.setData('text/plain', 'words')
      await expect(drag('dragover', area!, words)).toBe(true)
      await expect(area).not.toHaveClass('ads-file-upload__area--dragging')
      drag('dragover', area!, transfer([pdf]))
      await waitFor(() => expect(area).toHaveClass('ads-file-upload__area--dragging'))
      drag('dragleave', area!)
      await waitFor(() => expect(area).not.toHaveClass('ads-file-upload__area--dragging'))
    })
    await step('One is added, and the others say why not', async () => {
      await expect(drag('drop', area!, transfer([text, big, pdf, png]))).toBe(false)
      await expect(added).toHaveBeenCalledExactlyOnceWith([pdf])
      await expect(rejected).toHaveBeenCalledExactlyOnceWith([{ file: text, reason: 'type' }, { file: big, reason: 'size' }, { file: png, reason: 'count' }])
      await expect(area).not.toHaveClass('ads-file-upload__area--dragging')
    })
    await step('The same file can be chosen again', async () => {
      const field = input(canvasElement)
      pick(field, [png])
      pick(field, [png])
      await expect(added).toHaveBeenCalledTimes(3)
      await expect(field.files).toHaveLength(0)
    })
    await step('A disabled area takes nothing, and the page stays', async () => {
      await expect(drag('drop', off!, transfer([pdf]))).toBe(false)
      await expect(added).toHaveBeenCalledTimes(3)
    })
  },
}

export const Contract: Story = {
  name: 'Mistakes in untyped code',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => {
    const Area = FileUpload as unknown as ComponentType<Record<string, unknown>>
    const Card = FileUploadCard as unknown as ComponentType<Record<string, unknown>>
    const Format = FileFormatIcon as unknown as ComponentType<Record<string, unknown>>
    return <><Area label="Files" name="files" required /><Card status="done" progress={500}>a.toolong</Card><Card status="uploading" progress={500}>.env</Card><Format color="teal" size={12} aria-label="Unknown format" /></>
  },
  play: async ({ canvas, canvasElement }: Context) => {
    await expect(input(canvasElement)).not.toHaveAttribute('name')
    await expect(canvas.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
    await expect(canvas.getByRole('img', { name: 'Unknown format' })).toHaveTextContent('file')
    const area = { label: 'Files', onFilesAdd: fn(), onFilesReject: fn() }
    await expect(getFileUploadIssues({ ...area, accept: '.pdf, image/*, text/csv', maxSize: 10 })).toEqual([])
    await expect(getFileUploadIssues({ ...area, accept: 'pdf' })[0]).toContain('Write ".pdf"')
    await expect(getFileUploadIssues({ maxSize: '5 MB', onChange: fn(), name: 'a' })).toHaveLength(6)
    await expect(getFileUploadCardIssues({ children: 'a.pdf', status: 'uploading', progress: 0 })).toEqual([])
    await expect(getFileUploadCardIssues({ children: 'a.pdf', status: 'error' })[0]).toContain('onRetry or onRemove')
    await expect(getFileUploadCardIssues({ status: 'done', progress: 101 })).toHaveLength(4)
    await expect(getFileFormatIconIssues({ format: '.docx' })).toEqual([])
    await expect(getFileFormatIconIssues({ format: 'numbers', color: 'teal', size: 12 })).toHaveLength(3)
    await expect(getImageUploadIssues({ label: 'Logo', onFileAdd: fn(), onFileReject: fn() })).toEqual([])
    await expect(getImageUploadIssues({ compact: true, description: 'PNG' })).toHaveLength(4)
  },
}
