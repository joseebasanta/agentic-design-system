import type { Meta, StoryObj } from '@storybook/react-vite'
import { FileFormatIcon } from '@joseebasanta/agentic-design-system'
import { argTableFromDefaults } from '../../storybook/argTable'
import { fileFormatIconColors, fileFormatIconSizes } from './FileUpload.contract'
import { fileFormatIconDefaults } from './FileUpload.defaults'
import './FileUpload.stories.css'

const defaultTables = argTableFromDefaults(fileFormatIconDefaults)

const meta = {
  title: 'Components/FileUpload/FileFormatIcon',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-fileformaticon',
  component: FileFormatIcon,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  args: { format: 'pdf' },
  argTypes: {
    format: { control: 'text' },
    color: { control: 'select', options: fileFormatIconColors },
    size: { control: 'inline-radio', options: fileFormatIconSizes, table: defaultTables.size },
    ref: { control: false },
  },
} satisfies Meta<typeof FileFormatIcon>
export default meta
type Story = StoryObj<typeof meta>

/** The color follows from the format. A file name next to it says the format in text. */
export const KnownFormats: Story = {
  name: 'Known formats',
  render: (args) => <div className="file-upload-story-row">{['pdf', 'docx', 'xlsx', 'pptx', 'png', 'mp4', 'mp3', 'zip'].map((format) => <FileFormatIcon {...args} key={format} format={format} />)}</div>,
}

/** Choose a `color` for a format of your own. Longer names than 4 letters show FILE. */
export const OwnColor: Story = { name: 'Own color', args: { format: 'fig', color: 'purple', size: 32 } }
