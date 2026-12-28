import { people } from '../Avatar/Avatar.fixtures'
import type { LatestNotificationsProps } from './examples/LatestNotifications'
import type { NotificationItem } from './examples'

// Story data only. The companies and their logos are made up.

const logo = (color: string, mark: string) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><rect width="16" height="16" fill="${color}"/><path d="${mark}" fill="#fff"/></svg>`,
)}`

export const companies = {
  horizon: { name: 'Horizon Shift', logo: logo('#fb4ba3', 'M8 3l1.5 3.5L13 8 9.500 9.500 8 13 6.500 9.500 3 8l3.500-1.500z') },
  synergy: { name: 'Synergy HR', logo: logo('#7d52f4', 'M8 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z') },
  apex: { name: 'Apex Financial', logo: logo('#335cff', 'M8 4l4 8H9.500L8 9l-1.500 3H4z') },
  solaris: { name: 'Solaris', logo: logo('#1fc16b', 'M7 4h2v3h3v2H9v3H7V9H4V7h3z') },
}

export const person = (index: number) => {
  const { name, photo, color } = people[index]!
  return { name, src: photo, color }
}

export const notifications: NotificationItem[] = [
  {
    id: 'joined', person: person(0), unread: true, href: '#final-presentation', company: companies.horizon,
    title: <><strong>James Brown</strong> joined <strong>Final presentation</strong></>, time: '8 min ago', dateTime: '2026-03-21T03:12Z',
  },
  {
    id: 'request', person: person(1), unread: true, request: true, href: '#synergy', company: companies.synergy,
    title: <><strong>Sophia Williams</strong> asks to edit <strong>synergy.fig</strong></>, time: '2 hours ago', dateTime: '2026-03-21T01:20Z',
  },
  {
    id: 'file', person: person(2), href: '#files', company: companies.apex, file: { name: 'arthur.csv', size: '4 MB', href: '#arthur.csv' },
    title: <><strong>Arthur Taylor</strong> uploaded <strong>arthur.csv</strong></>, time: '3 hours ago', dateTime: '2026-03-21T00:20Z',
  },
  {
    id: 'comment', person: person(5), href: '#post', company: companies.solaris, message: "Fantastic! Let's dive right in 🚀",
    title: <><strong>Laura Perez</strong> commented on your post</>, time: '2 days ago', dateTime: '2026-03-19T09:00Z',
  },
  {
    id: 'old', person: person(3), archived: true, href: '#roadmap', company: companies.horizon,
    title: <><strong>Emma Wright</strong> shared <strong>Roadmap 2026</strong></>, time: '2 weeks ago', dateTime: '2026-03-07T09:00Z',
  },
]

export const latest: LatestNotificationsProps['items'] = [
  { id: 'lead', title: 'New lead', description: 'James Brown sent the web form', time: '10 min ago', dateTime: '2026-03-21T03:10Z', icon: 'user-6-line', color: 'blue', href: '#lead', unread: true },
  { id: 'goal', title: 'Campaign milestone', description: 'Spring sale reached 150% of its goal', time: '3 days ago', dateTime: '2026-03-18T09:00Z', icon: 'focus-2-line', color: 'orange', href: '#campaign' },
  { id: 'review', title: 'Performance reviews are due', description: 'Five people in your team', time: '4 days ago', dateTime: '2026-03-17T09:00Z', icon: 'pie-chart-line', color: 'purple', href: '#reviews' },
]
