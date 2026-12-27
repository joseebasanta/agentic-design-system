import { people } from '../Avatar/Avatar.fixtures'
import type { Person, Report } from './examples'

export const directory: Person[] = [
  ...people.filter(({ name }) => !name.startsWith('Arthur') && !name.startsWith('Emma'))
    .map(({ name, photo }) => ({ name, photo, username: name.split(' ')[0].toLowerCase() })),
  { name: 'Wei Chen', username: 'wei' },
  { name: 'Lena Müller', username: 'lena' },
]

export const pages = [
  { name: 'Recent transactions', href: '#transactions', icon: 'history-line' },
  { name: 'Your cards', href: '#cards', icon: 'bank-card-line' },
  { name: 'Statements for Ops / Payroll', href: '#statements', icon: 'folder-open-line' },
  { name: 'Ops / Payroll', href: '#payroll', icon: 'bank-line' },
] as const

export const reports: Report[] = [
  { name: 'Sales by region', about: 'Orders and income in each country, month by month', href: '#sales', icon: 'dashboard-line' },
  { name: 'Team workload', about: 'Who has too much to do, and who has time', href: '#workload', icon: 'group-line', isNew: true },
  { name: 'Unpaid invoices', about: 'What customers owe you, oldest first', href: '#invoices', icon: 'file-text-line' },
]

/** Stand-ins for a brand logo and a flag. */
export const Logo = () => <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#1fc16b" /><path d="M5 8q5-2 10 1M6 11q4-1.5 8 1M7 14q3-1 6 .5" stroke="#fff" strokeWidth="1.5" fill="none" strokeLinecap="round" /></svg>
export const Flag = () => <svg viewBox="0 0 20 20" aria-hidden="true"><clipPath id="command-menu-flag"><circle cx="10" cy="10" r="10" /></clipPath><g clipPath="url(#command-menu-flag)"><path fill="#009246" d="M0 0h7v20H0z" /><path fill="#fff" d="M7 0h6v20H7z" /><path fill="#ce2b37" d="M13 0h7v20h-7z" /></g></svg>
