import { useRef, useState } from 'react'
import {
  Avatar, AvatarGroup, Badge, Dropdown, DropdownItem, Icon, IconButton, KeyIcon, ProgressBar, Table, TableBody, TableCell, TableHeader,
  TableHeaderCell, TableRow,
} from '@joseebasanta/agentic-design-system'
import type { AvatarColor, IconName } from '@joseebasanta/agentic-design-system'

export type Project = {
  id: string
  name: string
  client: string
  icon: IconName
  topics: string[]
  members: { name: string; photo?: string; color?: AvatarColor }[]
  /** 0 to 100. */
  progress: number
}

/**
 * Projects with something else in each column: badges, people, a progress bar and a menu.
 * More than two actions go in one menu, so the rows stay calm.
 */
export function ProjectTable({ projects, onArchive }: { projects: Project[]; onArchive: (id: string) => void }) {
  return (
    <Table aria-label="Projects" minWidth={800}>
      <TableHeader>
        <TableHeaderCell width="28%">Project</TableHeaderCell>
        <TableHeaderCell>Topics</TableHeaderCell>
        <TableHeaderCell>Team</TableHeaderCell>
        <TableHeaderCell width="22%">Progress</TableHeaderCell>
        <TableHeaderCell labelHidden>Actions</TableHeaderCell>
      </TableHeader>
      <TableBody>
        {projects.map(({ id, name, client, icon, topics, members, progress }) => (
          <TableRow key={id}>
            <TableCell rowHeader media={<KeyIcon icon={<Icon name={icon} />} />} description={client}>{name}</TableCell>
            <TableCell>
              {topics.slice(0, 2).map((topic) => <Badge key={topic} color="blue">{topic}</Badge>)}
              {topics.length > 2 && <Badge aria-label={`${topics.length - 2} more topics`}>{`+${topics.length - 2}`}</Badge>}
            </TableCell>
            <TableCell>
              <AvatarGroup aria-label={`Team of ${name}`} size={24} max={3}>
                {members.map((member) => <Avatar key={member.name} name={member.name} src={member.photo} color={member.color} />)}
              </AvatarGroup>
            </TableCell>
            <TableCell><ProgressBar aria-label={`Progress of ${name}`} value={progress} /></TableCell>
            <TableCell actions={<ProjectMenu name={name} href={`#projects-${id}`} onArchive={() => onArchive(id)} />} />
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function ProjectMenu({ name, href, onArchive }: { name: string; href: string; onArchive: () => void }) {
  const button = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  return (
    <>
      <IconButton ref={button} size="x-small" appearance="neutral" visualStyle="ghost" icon={<Icon name="more-2-line" size={20} />}
        aria-label={`Actions for ${name}`} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} />
      <Dropdown anchor={button} open={open} onOpenChange={setOpen} align="end" aria-label={`Actions for ${name}`}>
        <DropdownItem href={href} leadingIcon={<Icon name="eye-line" />}>Open</DropdownItem>
        <DropdownItem href={`${href}-edit`} leadingIcon={<Icon name="pencil-line" />}>Edit</DropdownItem>
        <DropdownItem onClick={onArchive} leadingIcon={<Icon name="archive-line" />}>Archive</DropdownItem>
      </Dropdown>
    </>
  )
}
