import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button, LinkButton, PopoverFooter } from '@joseebasanta/agentic-design-system'
import { popoverFooterDefaults } from './Popover.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { PopoverDemo } from './Popover.fixtures'

const defaultTables = argTableFromDefaults(popoverFooterDefaults)

const meta = {
  title: 'Components/Popover/PopoverFooter',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-popoverfooter',
  component: PopoverFooter,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '320px' } } },
  args: {
    children: [
      <Button key="cancel" size="small" appearance="neutral" visualStyle="stroke" onClick={fn()}>Not now</Button>,
      <Button key="save" size="small" onClick={fn()}>Turn on</Button>,
    ],
  },
  argTypes: { children: { control: false }, leadingContent: { control: 'text' }, fullWidth: { control: 'boolean', table: defaultTables.fullWidth } },
  render: (args) => <PopoverDemo title="Weekly summary" description="Get an email every Monday with what your team did." footer={<PopoverFooter {...args} />} />,
} satisfies Meta<typeof PopoverFooter>
export default meta
type Story = StoryObj<typeof meta>

/** Two buttons share the width. The main one goes last. */
export const TwoButtons: Story = { name: 'Yes or not now' }

/** A few words next to the buttons, such as the step of a tour. */
export const WithSteps: Story = {
  name: 'Say which step it is',
  args: {
    leadingContent: 'Step 1 of 4',
    children: [
      <Button key="back" size="small" appearance="neutral" visualStyle="stroke" onClick={fn()}>Back</Button>,
      <Button key="next" size="small" onClick={fn()}>Next</Button>,
    ],
  },
}

/** A link for something less important, such as help. */
export const WithLink: Story = {
  name: 'Add a link',
  args: {
    leadingContent: <LinkButton appearance="neutral" underline="always" onClick={fn()}>Get help</LinkButton>,
    children: <Button size="small" onClick={fn()}>Turn on</Button>,
  },
}
