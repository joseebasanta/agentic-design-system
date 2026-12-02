import type { CSSProperties, ReactNode } from 'react'
import type { MotionSpeed } from '../tokens/motion'
import { motionImplementation } from '../tokens/motion'
import './Dissolve.css'

export interface DissolveProps {
  active: boolean
  speed?: MotionSpeed
  from: ReactNode
  to: ReactNode
}

/** Decorative visual layers. Keep semantic state and interactive content outside. */
export function Dissolve({ active, speed = motionImplementation.defaultSpeed, from, to }: DissolveProps) {
  const style = { '--ads-dissolve-duration': `var(--ads-motion-duration-${speed})` } as CSSProperties
  return (
    <span className="ads-motion-dissolve" data-active={active} aria-hidden="true" style={style}>
      <span className="ads-motion-dissolve__from">{from}</span>
      <span className="ads-motion-dissolve__to">{to}</span>
    </span>
  )
}
