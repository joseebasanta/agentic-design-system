import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn, waitFor } from 'storybook/test'
import { Avatar, AvatarGroup, CompactAvatarGroup } from '@joseebasanta/agentic-design-system'
import type { AvatarProps } from '@joseebasanta/agentic-design-system'
import { avatarDefaults } from './Avatar.defaults'
import {
  avatarBottomStatuses, avatarColors, avatarFallbacks, avatarSizes, avatarTopStatuses, compactAvatarGroupSizes,
  compactAvatarGroupVisualStyles, getAvatarGroupIssues, getAvatarIssues, getCompactAvatarGroupIssues,
} from './Avatar.contract'
import { apexLogo, people } from './Avatar.fixtures'
import { argTableFromDefaults } from '../../storybook/argTable'
import { OnCallTeam, RecipientList } from './examples'
import './Avatar.stories.css'

const defaultTables = argTableFromDefaults(avatarDefaults)
const [james, sophia, arthur, emma, matthew, laura] = people
const apex = { name: 'Apex', logo: <img src={apexLogo} alt="" /> }

const meta = {
  title: 'Components/Avatar/Avatar',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-avatar',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'layout'],
  component: Avatar,
  parameters: { layout: 'padded' },
  args: {
    name: 'Sophia Williams',
    src: 'photo',
    color: 'yellow',
    size: avatarDefaults.size,
    fallback: avatarDefaults.fallback,
    bottomStatus: 'online',
  },
  argTypes: {
    name: { control: 'text' },
    src: { control: 'inline-radio', options: ['photo', 'none'], mapping: { photo: sophia.photo, none: '' } },
    fallback: { control: 'inline-radio', options: avatarFallbacks, table: defaultTables.fallback },
    color: { control: 'select', options: avatarColors, table: defaultTables.color },
    size: { control: 'select', options: avatarSizes, table: defaultTables.size },
    topStatus: { control: 'select', options: [undefined, ...avatarTopStatuses] },
    bottomStatus: { control: 'select', options: [undefined, ...avatarBottomStatuses] },
    company: { control: false },
  },
} satisfies Meta<AvatarProps>
export default meta
type Story = StoryObj<AvatarProps>
type Context = StoryContext<AvatarProps>

/** Try every prop. Set `src` to none to see the initials. */
export const Playground: Story = {
  tags: ['!manifest'],
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByRole('img', { name: 'Sophia Williams, online' })).toBeVisible()
  },
}

const gallery = { layout: 'padded', controls: { disable: true } }

/**
 * Photos and initials in a list. The names are written next to the avatars, so each avatar is
 * `aria-hidden`. Full code: `examples/RecipientList.tsx`.
 */
export const RecipientsInAList: Story = {
  name: 'Show people in a list',
  parameters: gallery,
  render: () => <RecipientList onAdd={fn()} recipients={[
    { id: '1', name: james.name, contact: 'james@example.com', photo: james.photo, color: james.color, favorite: true },
    { id: '2', name: sophia.name, contact: 'sophia@example.com', photo: sophia.photo, color: sophia.color },
    { id: '3', name: emma.name, contact: 'emma@example.com', color: emma.color },
    { id: '4', name: matthew.name, contact: 'matthew@example.com', color: matthew.color },
  ]} />,
  play: async ({ canvas }: Context) => {
    await expect(canvas.queryByRole('img')).toBeNull()
    await expect(canvas.getByRole('listitem', { name: 'James Brown, favorite' })).toBeVisible()
    await expect(canvas.getByText('EW')).toBeVisible()
  },
}

/**
 * Write the status in words too, because the dots differ only by color. Full code:
 * `examples/OnCallTeam.tsx`.
 */
export const PeopleOnline: Story = {
  name: 'Show who is available',
  parameters: gallery,
  render: () => <OnCallTeam members={[
    { name: arthur.name, photo: arthur.photo, color: arthur.color, status: 'online' },
    { name: emma.name, photo: emma.photo, color: emma.color, status: 'busy' },
    { name: matthew.name, color: matthew.color, status: 'away' },
    { name: laura.name, color: laura.color, status: 'offline' },
  ]} />,
  play: async ({ canvas }: Context) => {
    for (const status of ['Online', 'Busy', 'Away', 'Offline']) await expect(canvas.getByText(status)).toBeVisible()
  },
}

/** Say where someone works with a logo in the bottom corner. `company.name` is what screen readers say. */
export const PersonAtACompany: Story = {
  name: 'Show where someone works',
  parameters: gallery,
  render: () => <Avatar size={64} name={arthur.name} src={arthur.photo} color={arthur.color} company={apex} />,
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByRole('img', { name: 'Arthur Taylor, Apex' })).toBeVisible()
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

/** Every Figma size, with a picture, initials, an icon and each kind of status. */
export const SizeMatrix: Story = {
  name: 'Figma Matrix · sizes',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="avatar-story-matrix">
    <div>{avatarSizes.map((size) => <Avatar key={size} size={size} name={james.name} src={james.photo} topStatus="verified" bottomStatus="online" />)}</div>
    <div>{avatarSizes.map((size) => <Avatar key={size} size={size} name={james.name} topStatus="pin" company={apex} />)}</div>
    <div>{avatarSizes.map((size) => <Avatar key={size} size={size} name="Unassigned" fallback="icon" />)}</div>
  </div>,
  play: async ({ canvasElement, canvas }: Context) => {
    // Figma: size, status size, and how far the status sticks out at the side.
    const figma = [[80, 32, 8], [72, 32, 8], [64, 28, 8], [56, 24, 6], [48, 20, 6], [40, 18, 6], [32, 16, 6], [24, 12, 4], [20, 10, 4]]
    for (const [index, avatar] of canvas.getAllByRole('img', { name: 'James Brown, verified, online' }).entries()) {
      const box = avatar.getBoundingClientRect()
      const [top, bottom] = ['top', 'bottom'].map((side) => avatar.querySelector(`.ads-avatar__status--${side}`)!.getBoundingClientRect())
      await expect([box.width, top.width, top.right - box.right]).toEqual(figma[index])
      await expect([box.height, bottom.height, bottom.right - box.right]).toEqual(figma[index])
      await expect([top.top - box.top, bottom.bottom - box.bottom]).toEqual([0, 0])
    }
    const initials = [...canvasElement.querySelectorAll('.ads-avatar__picture > span')]
    await expect(initials.map((node) => node.textContent)).toEqual(['JB', 'JB', 'JB', 'JB', 'JB', 'JB', 'J', 'J', 'J'])
    await expect(initials.map((node) => getComputedStyle(node).fontSize)).toEqual(['24px', '24px', '24px', '18px', '18px', '16px', '14px', '12px', '12px'])
  },
}

/** The six Figma colors, and every status. */
export const StatusMatrix: Story = {
  name: 'Figma Matrix · colors and statuses',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="avatar-story-matrix">
    <div>{people.map(({ name, color }) => <Avatar key={name} size={56} name={name} color={color} />)}</div>
    <div>{people.map(({ name, color, photo }) => <Avatar key={name} size={56} name={name} src={photo} color={color} />)}</div>
    <div>{avatarTopStatuses.map((status) => <Avatar key={status} size={80} name={sophia.name} color="yellow" topStatus={status} />)}</div>
    <div>
      {avatarBottomStatuses.map((status) => <Avatar key={status} size={80} name={arthur.name} color="blue" bottomStatus={status} />)}
      <Avatar size={80} name={arthur.name} color="blue" company={apex} />
    </div>
  </div>,
  play: async ({ canvas }: Context) => {
    // Every status is said in words, except the two that belong to a button.
    for (const words of ['verified', 'pinned', 'favorite', 'new notification']) {
      await expect(canvas.getByRole('img', { name: `Sophia Williams, ${words}` })).toBeVisible()
    }
    for (const words of [...avatarBottomStatuses, 'Apex']) {
      await expect(canvas.getByRole('img', { name: `Arthur Taylor, ${words}` })).toBeVisible()
    }
  },
}

/** Groups at every Figma size. */
export const GroupMatrix: Story = {
  name: 'Figma Matrix · groups',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => {
    const avatars = people.slice(0, 4).map(({ name, photo, color }) => <Avatar key={name} name={name} src={photo} color={color} />)
    return <div className="avatar-story-matrix">
      {avatarSizes.map((size) => <AvatarGroup key={size} aria-label={`Size ${size}`} size={size} total={13}>{avatars}</AvatarGroup>)}
      <div className="avatar-story-soft">
        {compactAvatarGroupVisualStyles.map((visualStyle) => <div key={visualStyle} className="avatar-story-matrix">
          {compactAvatarGroupSizes.map((size) => <CompactAvatarGroup key={size} aria-label={`${visualStyle} ${size}`} size={size} visualStyle={visualStyle} total={7}>{avatars}</CompactAvatarGroup>)}
        </div>)}
      </div>
    </div>
  },
  play: async ({ canvas }: Context) => {
    const widths = [336, 296, 256, 216, 192, 152, 136, 104, 84]
    for (const [index, size] of avatarSizes.entries()) {
      const box = canvas.getByRole('list', { name: `Size ${size}` }).getBoundingClientRect()
      await expect([box.width, box.height]).toEqual([widths[index], size])
    }
    // The "+4" text is as wide as the font makes it, so measure the space around it.
    const figma = { 40: [44, 10, 12], 32: [36, 8, 10], 24: [28, 6, 8] }
    for (const size of compactAvatarGroupSizes) {
      const group = canvas.getByRole('list', { name: `stroke ${size}` })
      const [box, last, more] = [group, group.children[2], group.children[3]].map((node) => node.getBoundingClientRect())
      await expect([box.height, more.left - last.right, box.right - more.right].map(Math.round)).toEqual(figma[size])
      await expect(last.left - box.left).toBe(2 + 2 * (size - 2))
    }
  },
}

const surfaces = () => <div className="avatar-story-matrix">
  <div>
    {people.map(({ name, photo, color }, index) => <Avatar key={name} size={48} name={name} src={index % 2 ? undefined : photo} color={color} topStatus={avatarTopStatuses[index]} />)}
    <Avatar size={48} name="Unassigned" fallback="icon" />
  </div>
  <div>{avatarBottomStatuses.map((status) => <Avatar key={status} size={48} name={arthur.name} color="blue" bottomStatus={status} />)}<Avatar size={48} name={arthur.name} color="blue" company={apex} /></div>
  <div>
    <AvatarGroup aria-label="Members" total={13}>{people.map(({ name, photo, color }) => <Avatar key={name} name={name} src={photo} color={color} />)}</AvatarGroup>
    {compactAvatarGroupVisualStyles.map((visualStyle) => <CompactAvatarGroup key={visualStyle} aria-label={visualStyle} size={32} visualStyle={visualStyle}>{people.map(({ name, color }) => <Avatar key={name} name={name} color={color} />)}</CompactAvatarGroup>)}
  </div>
</div>

export const ThemeSurfaces: Story = {
  name: 'Theme · light and dark',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <>
    <div className="avatar-story-surface" data-color-scope="" data-color-mode="light">{surfaces()}</div>
    <div className="avatar-story-surface" data-color-scope="" data-color-mode="dark">{surfaces()}</div>
  </>,
}

export const BrokenPicture: Story = {
  name: 'Test · picture that cannot load',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  args: { src: 'data:image/png;base64,broken', bottomStatus: undefined },
  play: async ({ canvas, canvasElement }: Context) => {
    await waitFor(() => expect(canvas.getByText('SW')).toBeVisible())
    await expect(canvasElement.querySelector('img')).toBeNull()
    await expect(canvas.getByRole('img', { name: 'Sophia Williams' })).toBeVisible()
  },
}

export const Names: Story = {
  name: 'Test · names and groups',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="avatar-story-row">
    {['Ana María Ruiz', 'plato', '王伟', '  Jo   Ek  ', '👩‍🚀 Ada (Lovelace)', '👩‍🚀'].map((name) => <Avatar key={name} name={name} />)}
    <Avatar name="Sophia Williams" bottomStatus="online" aria-label="Sophia Williams, en línea" />
    <AvatarGroup aria-label="Two people">{people.slice(0, 2).map(({ name }) => <Avatar key={name} name={name} />)}</AvatarGroup>
    <AvatarGroup aria-label="Many people" size={20} max={2} total={130} moreLabel={(count) => `${count} más`}>{people.map(({ name }) => <Avatar key={name} name={name} />)}</AvatarGroup>
  </div>,
  play: async ({ canvas, canvasElement }: Context) => {
    const letters = [...canvasElement.querySelectorAll('.avatar-story-row > .ads-avatar .ads-avatar__picture')].map((node) => node.textContent)
    await expect(letters).toEqual(['AR', 'P', '王', 'JE', 'AL', '', 'SW'])
    await expect(canvas.getByRole('img', { name: 'Sophia Williams, en línea' })).toBeVisible()
    // Everyone fits, so there is no "+0".
    await expect(canvas.getByRole('list', { name: 'Two people' }).children).toHaveLength(2)
    const many = canvas.getByRole('list', { name: 'Many people' })
    await expect(many.children).toHaveLength(3)
    await expect(many).toHaveTextContent('128 más')
    // Without this, right-to-left pages show "128+".
    await expect(canvas.getByText('+128')).toHaveAttribute('dir', 'ltr')
    // Three digits do not fit in the smallest circle, so it grows.
    await expect(many.lastElementChild!.getBoundingClientRect().width).toBeGreaterThan(20)
    await expect(many.lastElementChild!.scrollWidth).toBeLessThanOrEqual(many.lastElementChild!.clientWidth)
  },
}

export const UsageWarnings: Story = {
  name: 'Test · usage warnings',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  play: async () => {
    await expect(getAvatarIssues({ name: 'Emma Wright', size: 40, color: 'sky', topStatus: 'pin', bottomStatus: 'busy' })).toEqual([])
    const problems: [Parameters<typeof getAvatarIssues>[0], RegExp][] = [
      [{}, /needs a name/],
      [{ name: 'A', children: 'AB' }, /children are ignored/],
      [{ name: 'A', onClick: () => {} }, /inside a <button>/],
      [{ name: 'A', size: 44 }, /size=\{44\} is not supported and renders as 40/],
      [{ name: 'A', color: 'green' }, /color="green"/],
      [{ name: 'A', fallback: 'photo' }, /fallback="photo"/],
      [{ name: 'A', topStatus: 'online' }, /topStatus="online" is not supported and is not shown/],
      [{ name: 'A', bottomStatus: 'company' }, /bottomStatus="company"/],
      [{ name: 'A', bottomStatus: 'online', company: { name: 'Apex' } }, /company is ignored/],
      [{ name: 'A', company: {} }, /company needs a name/],
    ]
    for (const [props, message] of problems) {
      const issues = getAvatarIssues(props)
      await expect(issues).toHaveLength(1)
      await expect(issues[0]).toMatch(message)
    }
    await expect(getAvatarIssues({ name: 'A', size: 40, bottomStatus: 'online' }, true)).toHaveLength(2)

    await expect(getAvatarGroupIssues({ 'aria-label': 'Reviewers', max: 3, total: 9, size: 20 }, 3)).toEqual([])
    await expect(getAvatarGroupIssues({}, 0)).toHaveLength(2)
    await expect(getAvatarGroupIssues({ 'aria-hidden': true }, 3)).toEqual([])
    await expect(getAvatarGroupIssues({ 'aria-label': 'Reviewers', max: 0, total: 2, size: 44 }, 3)).toHaveLength(3)
    await expect(getCompactAvatarGroupIssues({ 'aria-label': 'Reviewers', size: 80, visualStyle: 'ghost' }, 3)).toHaveLength(2)
  },
}
