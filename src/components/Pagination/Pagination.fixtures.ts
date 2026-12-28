import { people } from '../Avatar/Avatar.fixtures'
import type { ArticleResultsProps } from './examples/ArticleResults'
import type { Member } from './examples'

// Story data only.

const roles = ['Marketing', 'People', 'Design', 'Front-end', 'Data', 'Operations', 'Support']

export const members: Member[] = Array.from({ length: 78 }, (_, index) => {
  const { name, photo, color } = people[index % people.length]!
  const team = Math.floor(index / people.length) + 1
  return { id: String(index + 1), name, photo, color, email: `${name.split(' ')[0]!.toLowerCase()}.${team}@example.com`, role: roles[index % roles.length]! }
})

export const articles: ArticleResultsProps['articles'] = [
  { id: 'invite', title: 'Invite your team', summary: 'Add people by email, or share a link that works for a week.', href: '#invite' },
  { id: 'roles', title: 'Roles and what they can do', summary: 'Owners pay, admins invite, and members work.', href: '#roles' },
  { id: 'remove', title: 'Remove somebody from a team', summary: 'Their files stay with the team, and they lose access at once.', href: '#remove' },
]
