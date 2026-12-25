import type { ReactNode } from 'react'
import type { AvatarBottomStatus, AvatarTopStatus } from './Avatar'

// Figma draws each status in a 32 px box, and the box shrinks with the avatar. These are its shapes.

const ring = (shape: ReactNode) => <g className="ads-avatar__status-ring">{shape}</g>
const base = (shape: ReactNode) => <g className="ads-avatar__status-base">{shape}</g>
const mark = (path: string, x: number, y: number) =>
  <path className="ads-avatar__status-mark" transform={`translate(${x} ${y})`} fillRule="evenodd" d={path} />
const disc = (glyph: ReactNode) => <>{ring(<circle cx="16" cy="16" r="14" />)}{base(<circle cx="16" cy="16" r="12" />)}{glyph}</>

const topShapes: Record<AvatarTopStatus, ReactNode> = {
  verified: <>
    {ring(<path transform="translate(2.414 2.414)" d="M17.929 3.101 15.707.879a3 3 0 0 0-4.243 0L9.243 3.101H6.101a3 3 0 0 0-3 3v3.142L.879 11.464a3 3 0 0 0 0 4.243l2.222 2.222v3.142a3 3 0 0 0 3 3h3.142l2.221 2.222a3 3 0 0 0 4.243 0l2.222-2.222h3.142a3 3 0 0 0 3-3v-3.142l2.222-2.222a3 3 0 0 0 0-4.243l-2.222-2.221V6.101a3 3 0 0 0-3-3z" />)}
    {base(<path transform="translate(4.414 4.414)" d="M15.515 3.101a1 1 0 0 1-.707-.293L12.293.293a1 1 0 0 0-1.414 0L8.364 2.808a1 1 0 0 1-.707.293H4.101a1 1 0 0 0-1 1v3.556a1 1 0 0 1-.293.707L.293 10.879a1 1 0 0 0 0 1.414l2.515 2.515a1 1 0 0 1 .293.707v3.556a1 1 0 0 0 1 1h3.556a1 1 0 0 1 .707.293l2.515 2.515a1 1 0 0 0 1.414 0l2.515-2.515a1 1 0 0 1 .707-.293h3.556a1 1 0 0 0 1-1v-3.556a1 1 0 0 1 .293-.707l2.515-2.515a1 1 0 0 0 0-1.414l-2.515-2.515a1 1 0 0 1-.293-.707V4.101a1 1 0 0 0-1-1z" />)}
    {mark('M10.081 1.414 3.374 8.121 0 4.748l1.414-1.415 1.96 1.96L8.667 0z', 11.293, 11.96)}
  </>,
  pin: disc(mark('m14.319 6.364-1.061 1.061-.531-.53-3.181 3.181-.53 2.652-1.062 1.061-3.181-3.183L1.06 14.319 0 13.258l3.712-3.712L.53 6.364l1.061-1.061 2.652-.53 3.182-3.181-.53-.531L7.955 0z', 9.417, 8.264)),
  favorite: disc(mark('M8 12.023 3.055 15l1.344-5.556L0 5.73l5.775-.456L8 0l2.224 5.274L16 5.73l-4.4 3.714L12.944 15z', 8, 8)),
  add: disc(mark('M6.943 5.057H12v1.886H6.943V12H5.057V6.943H0V5.057h5.057V0h1.886z', 10, 10)),
  remove: disc(mark('M5 3.642 8.642 0 10 1.358 6.358 5 10 8.642 8.642 10 5 6.358 1.358 10 0 8.642 3.642 5 0 1.358 1.358 0z', 11, 11)),
  notification: <>{ring(<circle cx="16" cy="16" r="8" />)}{base(<circle cx="16" cy="16" r="6" />)}</>,
}

export function TopStatus({ status }: { status: AvatarTopStatus }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className={`ads-avatar__status ads-avatar__status--top ads-avatar__status--${status}`}>
      {topShapes[status]}
    </svg>
  )
}

export function BottomStatus({ status }: { status: AvatarBottomStatus }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className={`ads-avatar__status ads-avatar__status--bottom ads-avatar__status--${status}`}>
      {ring(<circle cx="16" cy="16" r="10" />)}
      {base(<circle cx="16" cy="16" r="6" />)}
    </svg>
  )
}

/** Figma's Icon avatar: a white head and shoulders. */
export function Person() {
  return (
    <svg aria-hidden="true" viewBox="0 0 80 80" className="ads-avatar__person">
      <ellipse className="ads-avatar__person-body" cx="40" cy="78" rx="32" ry="24" />
      <circle cx="40" cy="32" r="16" />
    </svg>
  )
}
